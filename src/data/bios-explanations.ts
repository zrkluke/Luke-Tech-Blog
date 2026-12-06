export const biosExplanations = [
  {
    analogy:
      "把編譯好的程式存進 SSD，就像部署成品已放到磁碟；它還不等於正在執行的程序（process）。RAM 提供執行時需要的工作空間，CPU 執行指令。",
    limit:
      "實際的程式載入、記憶體管理與資料存取加速，需要 OS 和硬體配合；這裡只比喻保存與執行的差別。",
    confusion: [
      [
        "RAM 與 SSD",
        "兩者都能放資料，但 RAM 是工作空間；SSD 用來長期保存。一般 DRAM 斷電後無法可靠保留內容。",
      ],
      [
        "容量與運算速度",
        "SSD 更大不等於 RAM 更多；RAM 更多也不代表 CPU 執行每個指令都更快。",
      ],
    ],
  },
  {
    analogy:
      "把 BIOS 想成系統最早的準備階段：在一般應用程式能依賴 OS 之前，先建立硬體和載入流程需要的條件。",
    limit:
      "它不是 OS 啟動後才執行的啟動腳本，也不是每次都先完整載入 RAM 才能開始工作。",
    confusion: [
      [
        "BIOS 與 SPI Flash",
        "BIOS 是韌體程式；SPI Flash 是保存這份程式的硬體。程式由 CPU 執行，儲存晶片不會自己跑 BIOS。",
      ],
      [
        "沒有 SSD 與沒有韌體",
        "缺開機磁碟時仍可能進入韌體設定；必要韌體損壞則可能連早期初始化都無法完成。",
      ],
    ],
  },
  {
    analogy:
      "Register 可以類比成硬體 API 的入口，Controller 像實作功能的服務。寫入某個欄位可能設定模式或觸發動作，讀取則可能取得狀態。",
    limit:
      "這不是 HTTP API；讀寫可能有副作用，資料寬度、順序、權限與時序必須依硬體規格。",
    confusion: [
      [
        "Register 與一般變數",
        "RAM 變數主要保存資料；硬體 Register 的讀寫可能影響裝置。不能把任意位元都當成自由儲存空間。",
      ],
      [
        "CPU Register 與裝置 Register",
        "兩者都叫暫存器，但前者在 CPU 執行架構中使用，這課談的是控制器提供的硬體介面。",
      ],
    ],
  },
  {
    analogy:
      "位址有點像 API 路由：同樣送出一個值，送到不同處理端點（endpoint），效果可能不同。MMIO 把部分位址對應到裝置介面。",
    limit:
      "位址不是 URL；MMIO 是硬體位址映射機制，而且一般應用程式通常不能直接任意存取。",
    confusion: [
      [
        "記憶體位址與 RAM",
        "位址空間不全是 RAM。某些範圍對應硬體暫存器，某些範圍甚至沒有有效目標。",
      ],
      [
        "寫入值與寫入效果",
        "對 RAM 寫 1 是更新資料；對示例 LED 暫存器寫 1 才代表開燈，這個意義由裝置定義。",
      ],
    ],
  },
  {
    analogy:
      "可以先把 PCH 想成整合多個周邊服務的硬體集合：USB、SPI、GPIO 各有自己的介面與職責。",
    limit:
      "PCH 不是軟體套件，也不是所有資料都必經的單一中介層。實際整合位置因平台而異。",
    confusion: [
      [
        "CPU 與 PCH",
        "CPU 執行 BIOS 與 OS 指令；PCH 內的控制器提供特定周邊功能。",
      ],
      [
        "主記憶體與周邊路徑",
        "典型現代 PC 的 RAM 連到 CPU 的記憶體控制器，不是所有流量都先經 PCH。",
      ],
    ],
  },
  {
    analogy:
      "同一項服務在不同應用程式裡，可能需要各自的介接程式（adapter）。同樣地，BIOS 畫面的鍵盤支援與 OS 的驅動程式各自在自己的環境工作，最後操作同一個硬體。",
    limit:
      "兩邊的程式介面與使用時機不同，不能把 Windows 的驅動程式直接放進 BIOS 使用。",
    confusion: [
      [
        "硬體相同與支援程式相同",
        "同一個 USB 鍵盤，在 BIOS 畫面與 OS 裡使用的是各自環境的支援程式；前者可用，不代表後者一定可用。",
      ],
      [
        "OS 接手與韌體消失",
        "OS 通常接手主要裝置管理，但部分韌體功能仍可保留。補充段落會再解釋哪些服務可以繼續使用。",
      ],
    ],
  },
  {
    analogy:
      "輸出（Output）像設定值，輸入（Input）像讀取外部狀態；有效極性則像把原始值轉成業務含義的規則。",
    limit:
      "GPIO 是電氣介面，還有電壓、負載、上下拉等限制，不能只當成自由讀寫的 Boolean。",
    confusion: [
      [
        "方向與數值",
        "Input／Output 決定訊號方向；0／1 是狀態。設定 1 不會自動把輸入腳變成輸出腳。",
      ],
      [
        "High 與啟動",
        "High 表示高邏輯電位；Low 有效的電路會用 0 表示啟動。High 也不固定是 3.3 V。",
      ],
    ],
  },
  {
    analogy:
      "初始化很像服務啟動的相依關係圖：資料庫未就緒就啟動依賴它的工作，程式正確也可能失敗。韌體同樣要先滿足資源條件。",
    limit:
      "硬體還涉及供電、時脈（控制電路工作的節奏）與重置；單純等待固定時間，不能保證已就緒。",
    confusion: [
      [
        "階段與元件",
        "SEC、PEI、DXE 是初始化架構的階段，不是主機板上三顆晶片。",
      ],
      [
        "程式存在與現在能執行",
        "功能已編進映像，不代表早期環境就有足夠 RAM、服務或裝置可使用。",
      ],
    ],
  },
  {
    analogy:
      "ACPI 資料表像平台交給 OS 的描述文件，部分還包含可解讀執行的操作方法；OS 再依自己的策略處理事件。",
    limit:
      "ACPI 不只是靜態 JSON 設定，也不是所有裝置操作都必須經過的唯一通道。",
    confusion: [
      [
        "事件與政策",
        "闔蓋是事件或狀態；睡眠或繼續運作是 OS 政策的結果。相同訊號可以有不同反應。",
      ],
      [
        "ACPI 與 Driver",
        "ACPI 提供標準平台介面，不能取代所有裝置 Driver；它也不是一顆晶片。",
      ],
    ],
  },
  {
    analogy:
      "UEFI 像介面契約，EDK2 像可用來實作契約的開發框架；BIOS Image 則像針對目標環境建置出的成品。",
    limit:
      "這是角色類比，不表示 UEFI 和某個語言的 interface 完全相同，也不表示 EDK2 是唯一實作。",
    confusion: [
      [
        "規範與原始碼",
        "UEFI 定義介面與行為；EDK2 提供共用程式碼與工具。規範本身不能被 CPU 執行。",
      ],
      [
        "UEFI 與 PI",
        "SEC、PEI、DXE 主要屬於 PI 初始化架構，別把所有韌體內部細節都叫做 UEFI 規範。",
      ],
    ],
  },
  {
    analogy:
      "像整合廠商提供的軟體開發套件、商業框架與產品程式碼：共用元件提供基礎能力，產品團隊仍要完成配置、相容性與驗證。",
    limit:
      "實際交付可能是原始碼或二進位，取決於方案與授權；不是所有專案都有相同供應鏈。",
    confusion: [
      [
        "FSP 與完整 BIOS",
        "FSP 主要提供矽晶片初始化能力，不是拿來就能開機的完整產品韌體。",
      ],
      [
        "相同晶片與相同主機板",
        "相同 CPU 不保證 GPIO 接線、電源時序與裝置配置相同；RC 與 FSP 也沒有固定的包含關係。",
      ],
    ],
  },
  {
    analogy:
      "Package 像組織資源的套件目錄，Module 像有功能邊界的程式單位，Library 像建置時被連結使用的共用函式實作。",
    limit:
      "不能直接套用 npm 或動態載入的想像；EDK2 的 Library 實作通常在建置時選定並連結進 Module。",
    confusion: [
      [
        "組織與執行",
        "Package 組織程式資源，不是 CPU 直接執行的單位；真實硬體也不屬於 Package 內容。",
      ],
      [
        "宣告與實作",
        "套件的 DEC 宣告檔列出資源與介面；實際使用哪個 Library 實作，還要追平台建置設定，不能只看函式名稱。",
      ],
    ],
  },
];

export const biosExplanationsEn = [
  {
    analogy:
      "An executable on disk is like a deployed artifact. A running process uses RAM while the CPU executes its instructions.",
    limit: "Real systems also coordinate loading, virtual memory, and caching.",
    confusion: [
      [
        "RAM and SSD",
        "RAM provides temporary workspace. An SSD retains files when you turn the power off.",
      ],
      [
        "Capacity and speed",
        "More storage does not provide more RAM. More RAM does not make every CPU instruction faster.",
      ],
    ],
  },
  {
    analogy:
      "BIOS is part of the earliest system preparation, where the hardware and loading prerequisites are set up.",
    limit:
      "An ordinary startup script runs after the OS starts. Early firmware can start before the system has fully prepared RAM.",
    confusion: [
      [
        "BIOS and SPI flash",
        "BIOS is the program. SPI flash is the chip that keeps it when power is off.",
      ],
      [
        "No boot drive and damaged firmware",
        "Without a boot drive, firmware setup may still work. Essential firmware damage can prevent even early initialization.",
      ],
    ],
  },
  {
    analogy:
      "Think of a controller register as an entry point to a hardware API. A write may issue a command or configure the device.",
    limit:
      "The hardware specification defines allowed access widths, side effects, and ordering.",
    confusion: [
      [
        "Register and ordinary variable",
        "RAM typically stores data. A write to a register can change a device or acknowledge an event.",
      ],
      [
        "CPU register and device register",
        "CPU registers participate in instruction execution. Device registers expose the controls and status of a controller.",
      ],
    ],
  },
  {
    analogy:
      "A physical address is like a route to a specific target. Sending the same value to different targets can have different effects.",
    limit:
      "The hardware decodes the address. The program still needs permission and the correct access width.",
    confusion: [
      [
        "Address space and RAM",
        "Some addresses map to device registers. Some ranges have no valid target.",
      ],
      [
        "Write value and write effect",
        "Writing 1 into RAM stores 1. Writing 1 into the example LED register turns on the light.",
      ],
    ],
  },
  {
    analogy:
      "Picture the PCH as a collection of specialized circuits. USB, SPI, and GPIO controllers each have their own jobs.",
    limit:
      "Platform diagrams show which controllers are inside the PCH and which are elsewhere.",
    confusion: [
      [
        "CPU and PCH",
        "The CPU executes the instructions. Controllers inside the PCH perform hardware tasks.",
      ],
      [
        "Memory path and peripheral path",
        "Main memory typically connects to the CPU's memory controller. Some peripheral traffic goes through the PCH.",
      ],
    ],
  },
  {
    analogy:
      "Different execution environments can use their own adapters to operate the same hardware.",
    limit:
      "Windows and BIOS expect different interfaces and use them at different points in boot.",
    confusion: [
      [
        "Same device and same software",
        "BIOS setup and the operating system use their own support for the keyboard.",
      ],
      [
        "OS handoff and firmware availability",
        "The OS takes over device management. Some firmware interfaces remain available.",
      ],
    ],
  },
  {
    analogy:
      "Input reads a value from the outside. Output sets a value. Active polarity maps the raw value to its meaning.",
    limit:
      "GPIO is electrical. The circuit has voltage and load limits, and an input needs a defined level.",
    confusion: [
      [
        "Direction and value",
        "Direction controls where the signal comes from. A value of 0 or 1 describes its level.",
      ],
      [
        "High and active",
        "High is a logic level. A circuit with active-low behavior uses Low as its active state.",
      ],
    ],
  },
  {
    analogy:
      "A service can fail if it starts before its database is ready. Firmware stages likewise need the resources they depend on.",
    limit:
      "Power, clock, and reset all affect hardware readiness. An elapsed delay alone cannot confirm readiness.",
    confusion: [
      [
        "Boot phases and chips",
        "SEC, PEI, DXE, and BDS describe stages of execution.",
      ],
      [
        "Code exists and code can run now",
        "Code built into the image still needs enough memory and the relevant hardware at execution time.",
      ],
    ],
  },
  {
    analogy:
      "ACPI tables are descriptions the platform supplies to the OS. Some include small methods the OS can execute.",
    limit:
      "The OS interprets the descriptions and still has its own device drivers and power policy.",
    confusion: [
      [
        "Event and policy",
        "A closed lid describes a state. Sleep is one response the OS can choose.",
      ],
      [
        "ACPI and drivers",
        "ACPI provides platform descriptions and certain methods. Drivers manage their devices.",
      ],
    ],
  },
  {
    analogy:
      "UEFI is an interface contract. EDK2 helps build an implementation. The image is the deployment artifact.",
    limit: "Other implementations can follow the same UEFI specification.",
    confusion: [
      [
        "Specification and source",
        "The specification describes the shared interface. EDK2 provides source code and tools.",
      ],
      [
        "UEFI and PI",
        "UEFI defines firmware interfaces. PI describes internal initialization such as PEI and DXE.",
      ],
    ],
  },
  {
    analogy:
      "A firmware project can combine a vendor SDK, a shared framework, and product code.",
    limit:
      "Suppliers can deliver source or precompiled components, with terms and versions that depend on the project.",
    confusion: [
      [
        "FSP and the finished firmware image",
        "FSP contributes chip initialization. A complete image also needs board integration and other firmware code.",
      ],
      [
        "Same CPU and same board design",
        "Boards using the same CPU can still differ in GPIO wiring, power timing, and attached devices.",
      ],
    ],
  },
  {
    analogy:
      "A package groups resources, a module owns a function, and a library supplies code that can be linked into the module.",
    limit:
      "EDK2 selects and links library implementations at build time in the typical flow shown here.",
    confusion: [
      [
        "Organization and execution",
        "The package organizes project files. The CPU runs built module code when the platform starts it.",
      ],
      [
        "Declaration and implementation",
        "A package can declare the interface. The platform build settings decide which implementation the module uses.",
      ],
    ],
  },
];
