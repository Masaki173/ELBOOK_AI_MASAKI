FROM quay.io/centos/centos:stream10

RUN dnf -y update && \
    dnf -y install curl git tar gzip && \
    curl -fsSL https://rpm.nodesource.com/setup_20.x | bash - && \
    dnf -y install nodejs && \
    npm install -g typescript ts-node && \
    dnf clean all

WORKDIR /workspace