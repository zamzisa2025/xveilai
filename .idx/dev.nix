{ pkgs, ... }: {
  # Which nixpkgs channel to use.
  channel = "stable-23.11"; # Or "unstable"
  # Use https://search.nixos.org/packages to find packages
  packages = [
    pkgs.nodejs_20
    pkgs.firebase-tools
  ];
  # Sets environment variables in the workspace
  env = {};
  # Fast way to run commands on a file change
  hm.onFileChange = {
    enable = true;
    # commands = [
    #   [ "echo" "File changed!" ]
    # ];
  };
  # Pinned Nixpkgs version based on the channel, plus any overlays.
  # dev.nix.revision = "nixpkgs/a04e578a19d7aabf3c914d9b359f425b7d9073e4";
}
