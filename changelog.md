## 部署 largest bucket

http://localhost:3000/account/bg.png

docker pull registry.cn-hangzhou.aliyuncs.com/nicklin99/oss-proxy
docker rm -f oss-proxy-largest
docker run --name oss-proxy-largest \
 -e OSS_ENDPOINT=oss-cn-hangzhou-internal.aliyuncs.com \
 -e OSS_ACCESS_KEY_ID= \
 -e OSS_ACCESS_KEY_SECRET= \
 -e OSS_BUCKET= \
 -dp 127.0.0.1:18030:3000 \
 registry-vpc.cn-hangzhou.aliyuncs.com/nicklin99/oss-proxy
