{pkgs}: {
  deps = [
    pkgs.jdk21_headless
    pkgs.unzip
    pkgs.android-tools
    pkgs.gradle
    pkgs.jdk17_headless
  ];
}
