export const biosPhotos = {
  "cpu-package": {
    title: "CPU 實物：Intel Core i5-2500K",
    caption:
      "金屬頂蓋下是處理器；它和保存 BIOS 程式的快閃記憶體（Flash）是不同元件。",
    author: "Ashley Pomeroy",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    url: "https://commons.wikimedia.org/wiki/File:Intel_Core_i5-2500k_7754.jpg",
  },
  ram: {
    title: "RAM 實物：DDR4 記憶體模組",
    caption:
      "DDR4 是記憶體的一種規格。照片中的紅色外殼是散熱片；這條 RAM 提供執行時的工作空間。",
    author: "ElooKoN",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    url: "https://commons.wikimedia.org/wiki/File:RAM_Module_(SDRAM-DDR4).jpg",
  },
  ssd: {
    title: "SSD 實物：打開外殼的 860 Pro",
    caption:
      "內部有電路板與保存資料的記憶體晶片；這是 2.5 吋 SSD 的外觀例子，SSD 也有其他尺寸與外型。",
    author: "Michael Bemmerl",
    license: "CC BY 3.0 DE",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/de/",
    url: "https://commons.wikimedia.org/wiki/File:Samsung_SSD_860_Pro_opened.jpg",
  },
  pch: {
    title: "PCH 實物：Intel H81",
    caption:
      "PCH 是整合多種周邊控制器的晶片，第 5 課會詳細介紹。照片看到的是外部封裝，看不到內部控制器；接點也不一定露在四周。",
    author: "Jpogi",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    url: "https://commons.wikimedia.org/wiki/File:Intel_DH82H81_PCH.JPG",
  },
  flash: {
    title: "SPI Flash 實物：Winbond 25Q80BV",
    caption:
      "這是透過 SPI 介面通訊的快閃記憶體，斷電後仍能保存資料；照片本身不能證明晶片裡存的是哪份韌體。",
    author: "Raimond Spekking",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    url: "https://commons.wikimedia.org/wiki/File:Terra_Pad_1050_-_Winbond_25Q80BVSIG_on_mainboard-0640.jpg",
  },
};
export const lessonPhotos = [
  ["cpu-package", "ram", "ssd"],
  ["cpu-package", "flash"],
  ["pch"],
  ["ram", "pch"],
  ["cpu-package", "pch"],
  ["cpu-package", "pch"],
  ["pch"],
  ["ram", "flash"],
  ["pch"],
  ["flash"],
  ["cpu-package", "pch"],
  ["flash"],
] as (keyof typeof biosPhotos)[][];

export const biosPhotoCopyEn = {
  "cpu-package": {
    title: "CPU: Intel Core i5-2500K",
    caption:
      "The metal lid covers the processor. Firmware storage is a separate component.",
  },
  ram: {
    title: "RAM: DDR4 memory module",
    caption:
      "DDR4 is a memory standard. The red cover in the photo is a heat spreader. The module provides working memory for running programs.",
  },
  ssd: {
    title: "SSD: Samsung 860 Pro with its case open",
    caption:
      "This 2.5-inch drive contains a circuit board and memory chips that retain data.",
  },
  flash: {
    title: "SPI flash: Winbond 25Q80BV",
    caption:
      "Flash memory retains data without power. SPI is the communication interface. The package alone does not show which firmware is stored inside.",
  },
  pch: {
    title: "PCH: Intel H81",
    caption:
      "The photo shows the chip package on a motherboard. The controllers are inside the package.",
  },
};
