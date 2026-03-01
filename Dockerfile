FROM registry.cn-hangzhou.aliyuncs.com/nicklin99/node20-runtime:latest
COPY package.json package-lock.json .

RUN npm install

COPY index.js .

CMD ["npm", "start" ]