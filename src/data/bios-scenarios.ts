import { biosText } from "@/lib/bios-copy";

export function biosScenarios(
  locale?: string,
): Record<number, { label: string; options: [string, string, string][] }> {
  const t = biosText(locale);
  return {
    1: {
      label: t("程式目前在哪個步驟？", "Which step is the program in?"),
      options: [
        [
          t("儲存在 SSD", "Stored on SSD"),
          t(
            "SSD：保存程式 → 尚未執行",
            "SSD stores the program before execution",
          ),
          t(
            "檔案存在不代表程式正在運作；關機後 SSD 仍可保留資料。",
            "The file persists on the SSD when power is off.",
          ),
        ],
        [
          t("載入 RAM", "Load into RAM"),
          t("SSD → RAM：準備執行", "SSD → RAM: prepare to run"),
          t(
            "OS 將需要的程式與資料載入記憶體。這個示意省略快取與虛擬記憶體。",
            "The OS loads the code and data into memory. This model omits caching and virtual memory.",
          ),
        ],
        [
          t("CPU 執行", "Run on CPU"),
          t(
            "CPU 讀取指令 → 計算 10 + 20 → 結果 30",
            "CPU reads instructions → calculates 10 + 20 → result 30",
          ),
          t(
            "執行指令的是 CPU；RAM 提供工作空間，SSD 保存檔案。",
            "The CPU runs instructions. RAM provides workspace, and the SSD stores the file.",
          ),
        ],
      ],
    },
    2: {
      label: t("選一種開機情境", "Choose a boot scenario"),
      options: [
        [
          t("韌體與開機磁碟正常", "Firmware and boot drive work"),
          t(
            "CPU 執行韌體 → 初始化 → 載入開機程式 → OS",
            "CPU runs firmware → Initializes hardware → Starts loader → OS",
          ),
          t(
            "各項必要條件成立，才有機會順利進入作業系統。",
            "With these requirements met, the system can proceed to the OS.",
          ),
        ],
        [
          t("沒有可用的開機磁碟", "No usable boot drive"),
          t(
            "CPU 執行韌體 → 初始化 → 找不到開機目標",
            "CPU runs firmware → Initializes hardware → No boot target",
          ),
          t(
            "仍可能進入韌體設定畫面。沒有 SSD 不等於 CPU 完全無法執行程式。",
            "Firmware setup may still work because the CPU can run the firmware without an SSD.",
          ),
        ],
        [
          t("必要韌體損壞", "Essential firmware is corrupt"),
          t("重置 → 必要初始化受阻", "Reset → Required initialization blocked"),
          t(
            "可能無法正常開機；是否能復原取決於平台設計。",
            "Normal boot may be blocked. Recovery depends on the platform.",
          ),
        ],
      ],
    },
    5: {
      label: t("CPU 要存取哪個對象？", "What does the CPU access?"),
      options: [
        [
          "RAM",
          t("CPU 內的記憶體控制器 ↔ RAM", "CPU memory controller ↔ RAM"),
          t(
            "典型現代 PC 的主記憶體不經由 PCH 存取。",
            "In this typical design, the CPU reaches main memory directly through its memory controller.",
          ),
        ],
        [
          t("PCH 的 USB 裝置", "USB device via PCH"),
          t(
            "CPU ↔ PCH 的 USB 控制器 ↔ USB 裝置",
            "CPU ↔ PCH USB controller ↔ USB device",
          ),
          t(
            "PCH 整合控制器；真正執行 BIOS 或作業系統程式的仍是 CPU。",
            "The PCH contains the controller. The CPU runs the firmware and OS code.",
          ),
        ],
        [
          t("PCH 的 GPIO", "GPIO via PCH"),
          t(
            "CPU → PCH 的 GPIO Controller → 接腳",
            "CPU → PCH GPIO controller → Pin",
          ),
          t(
            "這裡示範 PCH 的 GPIO；其他平台也可能由 SoC 或外接晶片提供。",
            "This example uses GPIO in the PCH. Other platforms can provide GPIO through the SoC or a separate chip.",
          ),
        ],
      ],
    },
    6: {
      label: t("你現在在哪裡使用鍵盤？", "Where are you using the keyboard?"),
      options: [
        [
          t("BIOS 設定畫面", "BIOS setup"),
          t(
            "CPU 執行 BIOS 的鍵盤支援程式 → USB 控制器 → 鍵盤",
            "CPU runs BIOS keyboard support → USB controller → Keyboard",
          ),
          t(
            "尚未進入作業系統，由 BIOS 提供鍵盤支援。",
            "BIOS provides keyboard support before the OS starts.",
          ),
        ],
        [
          t("作業系統內", "Operating system"),
          t(
            "CPU 執行 OS 的驅動程式 → USB 控制器 → 鍵盤",
            "CPU runs OS driver → USB controller → Keyboard",
          ),
          t(
            "OS 的驅動程式負責作業系統中的裝置管理與輸入處理。",
            "The OS driver manages the device and processes keyboard input.",
          ),
        ],
      ],
    },
  };
}
