FROM node:22-bookworm

# Install system dependencies
RUN apt-get update && apt-get install -y \
  git \
  curl \
  jq \
  && rm -rf /var/lib/apt/lists/*

# Install GitHub CLI
RUN curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg \
  | dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg \
  && echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" \
  | tee /etc/apt/sources.list.d/github-cli.list > /dev/null \
  && apt-get update && apt-get install -y gh \
  && rm -rf /var/lib/apt/lists/*

# Rename the base image's "node" user (UID 1000) to "agent".
# This keeps UID 1000 so that --userns=keep-id (Podman) and
# --user 1000:1000 (Docker) map to the correct home directory owner.
RUN usermod -d /home/agent -m -l agent node && \
    mkdir -p /home/agent && \
    chmod 777 /home/agent
USER agent

# Pre-create .gitconfig so runtime git config --global calls can write to it.
# Sandcastle runs the container as the host user's UID/GID (not agent/1000),
# so .gitconfig must be world-writable for git config calls to succeed.
RUN git config --global safe.directory '*' && chmod 666 /home/agent/.gitconfig

# Install Claude Code CLI
RUN curl -fsSL https://claude.ai/install.sh | bash

# Add Claude to PATH
ENV PATH="/home/agent/.local/bin:$PATH"

# Sandcastle runs the container as the host user's UID/GID (not agent/1000).
# The installer creates ~/.claude/ and ~/.claude.json owned by agent (UID 1000)
# with restrictive permissions, so the runtime UID can't write session files or
# read the auth config. Make them world-accessible.
RUN chmod -R 777 /home/agent/.claude && chmod 666 /home/agent/.claude.json

# Same issue applies to the npm cache - pre-create and make world-writable
# so the runtime UID (host user, not agent/1000) can write to it.
RUN mkdir -p /home/agent/.npm && chmod -R 777 /home/agent/.npm

WORKDIR /home/agent

# In worktree sandbox mode, Sandcastle bind-mounts the git worktree at /home/agent/workspace
# and overrides the working directory to /home/agent/workspace at container start.
# Structure your Dockerfile so that /home/agent/workspace can serve as the project root.
ENTRYPOINT ["sleep", "infinity"]
