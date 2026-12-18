---
title: WireGuard介绍与安装
date: 2026-12-17
updated:
description:
cover: /img/mslnqf.jpg
tag:
  - WireGuard
categories:
  - VPN
---
## WireGuard介绍
**WireGuard** 是一款极其简单、快速且现代化的 VPN，它采用了最先进的加密技术。其目标是比 **IPsec** 更快、更简单、更精简、更实用，同时避免 IPsec 带来的诸多麻烦。它的性能也远超 **OpenVPN**。WireGuard 被设计为一款通用 VPN，可运行于嵌入式接口和超级计算机等各种环境中，适用于多种不同的场景。
##  WireGuard部署
参考[wireguard官网](https://www.wireguard.com/)
### 创建实例
**Google Cloud** 有免费额度可以创建虚拟机，详情见 [Google Cloud 官网](https://docs.cloud.google.com/)

以 **Ubuntu 24.04 LTS Minimal** 系统为例。
* 记得开放**UDP端口51820**(可改)
###   WireGuard安装
新建 shell 脚本 **wireguard_install.sh**，复制以下内容执行。
```javascript
#!/usr/bin/env bash
set -euo pipefail

read -r -p "请输入公网IP: " IP
read -r -p "请输入端口: " IPort
read -r -p "请输入需要创建的客户端数量: " NUM

export DEBIAN_FRONTEND=noninteractive
apt update
apt install -y wireguard qrencode curl vim iptables

echo 'net.ipv4.ip_forward=1' | tee /etc/sysctl.d/99-wireguard.conf
sysctl --system

ens="$(ip route get 1.1.1.1 | awk '{for(i=1;i<=NF;i++) if($i=="dev") print $(i+1)}')"
umask 077

# 服务端密钥
wg genkey | tee server_private.key | wg pubkey > server_public.key
server_private="$(cat server_private.key)"
server_public="$(cat server_public.key)"

# 生成所有客户端密钥
declare -a client_priv client_pub
for i in $(seq 1 "$NUM"); do
    wg genkey | tee "client${i}_private.key" | wg pubkey > "client${i}_public.key"
    client_priv[$i]="$(cat "client${i}_private.key")"
    client_pub[$i]="$(cat "client${i}_public.key")"
done

# 写服务端配置
{
    echo "[Interface]"
    echo "PrivateKey = ${server_private}"
    echo "Address = 10.8.0.1/24"
    echo "ListenPort = ${IPort}"
    echo "MTU = 1380"
    echo "PostUp = iptables -A FORWARD -i %i -j ACCEPT; iptables -t nat -A POSTROUTING -o ${ens} -j MASQUERADE"
    echo "PostDown = iptables -D FORWARD -i %i -j ACCEPT; iptables -t nat -D POSTROUTING -o ${ens} -j MASQUERADE"
    for i in $(seq 1 "$NUM"); do
        echo ""
        echo "[Peer]"
        echo "PublicKey = ${client_pub[$i]}"
        echo "AllowedIPs = 10.8.0.$((i+1))/32"
    done
} > /etc/wireguard/wg0.conf

# 生成客户端配置
for i in $(seq 1 "$NUM"); do
    cat > "client${i}.conf" <<EOF
[Interface]
PrivateKey = ${client_priv[$i]}
Address = 10.8.0.$((i+1))/24
DNS = 1.1.1.1
MTU = 1380

[Peer]
PublicKey = ${server_public}
Endpoint = ${IP}:${IPort}
AllowedIPs = 0.0.0.0/0
PersistentKeepalive = 25
EOF
done

systemctl restart wg-quick@wg0
systemctl enable wg-quick@wg0

echo "完成。客户端配置：client1.conf ~ client${NUM}.conf"
```
执行脚本
```javascript
bash wireguard_install.sh
```
### WireGuard使用
查看指定接口。
```javascript
wg show wg0
```
客户端可扫码连接或导入client.conf配置。
```javascript
qrencode -t ansiutf8 < client1.conf
```
### WireGuard报错
连接服务端发现无法使用，没有流量转发。
谷歌使用gVNIC 驱动的实例，查看硬件 GRO 特性是否处于开启状态。
```javascript
ethtool -k <你的网卡名> | grep rx-gro-hw
rx-gro-hw: on
```
查看内核日志中的 gve 与 WireGuard 相关记录。
```javascript
dmesg -T | grep -iE 'gve|gvnic|wireguard|wg0|tun'
```
执行后重新启动 WireGuard。
```javascript
for NETDEV in $(ls /sys/class/net); do
  if ethtool -i "$NETDEV" 2>/dev/null | grep -qx 'driver: gve'; then
    sudo ethtool -K "$NETDEV" rx-gro-hw off
  fi
done
```
注意此设置重启后失效。