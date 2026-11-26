# -*- mode: ruby -*-
# vi: set ft=ruby :

Vagrant.configure("2") do |config|
  config.vm.box = "ubuntu/jammy64"
  config.vm.hostname = "vagrant-ubuntu-server"

  # Network configuration
  config.vm.network "forwarded_port", guest: 80, host: 8080
  # Commenté pour éviter le conflit DHCP VirtualBox
  # config.vm.network "private_network", type: "dhcp"
  config.vm.network "private_network", ip: "192.168.56.10"

  # Synced folder
  config.vm.synced_folder ".", "/vagrant"

  # Provider-specific configuration
  config.vm.provider "virtualbox" do |vb|
    vb.memory = "2048"
    vb.cpus = 2
  end

  # Provisioning shell script
  config.vm.provision "shell", inline: <<-SHELL
    # Update package list
    apt-get update

    # Install Nginx
    apt-get install -y nginx

    # Install Docker
    apt-get install -y ca-certificates curl gnupg
    install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    chmod a+r /etc/apt/keyrings/docker.gpg
    echo \
      "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
      $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
      tee /etc/apt/sources.list.d/docker.list > /dev/null
    apt-get update
    apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

    # Install kubectl
    curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
    install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

    # Copy web files to Nginx
    rm -rf /var/www/html/*
    cp -r /vagrant/html/* /var/www/html/

    # Restart Nginx
    systemctl restart nginx
    systemctl enable nginx

    # Start Docker
    systemctl start docker
    systemctl enable docker

    echo "Provisioning complete!"
  SHELL
end
