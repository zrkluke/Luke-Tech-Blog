export const biosSeries = [
  ["電腦是如何運作的？", "computer-basics"],
  ["為什麼電腦需要 BIOS？", "why-bios"],
  ["程式如何控制硬體？", "controllers-registers"],
  ["MMIO：位址如何連到硬體？", "mmio"],
  ["PCH 在電腦裡做什麼？", "pch"],
  ["BIOS 與 Driver 的分工", "bios-and-drivers"],
  ["GPIO：輸入與輸出", "gpio"],
  ["BIOS 為什麼分階段開機？", "boot-phases"],
  ["ACPI：讓 OS 理解平台", "acpi"],
  ["UEFI 與 EDK2 差在哪？", "uefi-edk2"],
  ["Intel、AMI 與 BIOS Team", "firmware-ecosystem"],
  ["Module、Library、Package", "code-organization"],
].map(([title, slug], index) => ({
  title,
  number: index + 1,
  slug: `bios-${String(index + 1).padStart(2, "0")}-${slug}`,
}));

export const biosTitlesEn = [
  "How Does a Computer Run a Program?",
  "Why Does a Computer Need BIOS?",
  "How Does Software Control Hardware?",
  "MMIO and Hardware Addresses",
  "What Does the PCH Do?",
  "BIOS and Operating System Drivers",
  "GPIO Inputs and Outputs",
  "Why Does Firmware Boot in Phases?",
  "How ACPI Helps the OS Understand the Hardware",
  "UEFI, EDK2, and the BIOS Image",
  "Intel, AMI, and the Product BIOS Team",
  "Modules, Libraries, and Packages in EDK2",
];
