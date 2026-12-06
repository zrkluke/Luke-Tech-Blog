import { biosText } from "./bios-copy.ts";

export type VisualIcon =
  | "cpu"
  | "ram"
  | "register"
  | "led"
  | "code"
  | "disk"
  | "power"
  | "clock"
  | "gear"
  | "usb"
  | "keyboard"
  | "pin"
  | "wave-high"
  | "wave-low"
  | "button"
  | "laptop"
  | "closed-laptop"
  | "moon"
  | "file"
  | "folder";
export type VisualTone = "active" | "success" | "muted" | "warning";
export interface VisualNode {
  icon: VisualIcon;
  title: string;
  value: string;
  detail: string;
  tone: VisualTone;
  lit?: boolean;
  badge?: string;
}
export interface VisualLink {
  label: string;
  active: boolean;
  blocked?: boolean;
  packet?: string;
}
export interface VisualScene {
  layout: "linear" | "branches" | "package";
  caption: string;
  nodes: VisualNode[];
  links: VisualLink[];
}
export interface VisualInput {
  lesson: number;
  scenario: number;
  target: string;
  value: number;
  ram: number;
  led: number;
  direction: string;
  level: number;
  active: boolean;
  pressed: boolean;
  closed: boolean;
  policy: string;
  board: string;
  config: string;
  writeCompleted?: boolean;
  rw?: number;
  event?: number;
  firmwareDriver?: boolean;
  osDriver?: boolean;
}
const node = (
  icon: VisualIcon,
  title: string,
  value: string,
  detail = "",
  tone: VisualTone = "active",
): VisualNode => ({ icon, title, value, detail, tone });
const link = (
  label: string,
  active = true,
  packet = "•",
  blocked = false,
): VisualLink => ({ label, active, packet, blocked });
export function biosScene(v: VisualInput, locale?: string): VisualScene {
  const t = biosText(locale);
  const scene = (
    caption: string,
    nodes: VisualNode[],
    links: VisualLink[],
    layout: VisualScene["layout"] = "linear",
  ): VisualScene => ({ caption, nodes, links, layout });
  if (v.lesson === 3) {
    const rw = v.rw ?? 1,
      event = v.event ?? 1;
    return scene(
      t(
        "相同寫入值，不同欄位規則：RW 保存設定；W1C 寫 1 清除、寫 0 保持。",
        "Try the same value on both fields. RW stores the setting. W1C clears on a write of 1 and keeps its state on a write of 0.",
      ),
      [
        node(
          "cpu",
          t("CPU 寫入", "CPU writes"),
          v.writeCompleted
            ? t("兩個欄位各寫入 ", "Wrote this value to each field: ") + v.value
            : t("尚未寫入", "No writes yet"),
          t(
            "比較兩次獨立寫入的效果",
            "Compare the effects of two separate writes",
          ),
        ),
        {
          ...node(
            "register",
            t("RW 控制欄位", "RW control field"),
            t("目前值：", "Current value: ") + rw,
            t("設定值直接控制 LED", "The setting controls the LED"),
          ),
          lit: Boolean(rw),
          badge: rw ? t("LED 亮", "LED on") : t("LED 滅", "LED off"),
        },
        node(
          "register",
          t("W1C 事件欄位", "W1C event field"),
          t("目前值：", "Current value: ") + event,
          event
            ? t("硬體已記錄事件，尚未清除", "Hardware event remains recorded")
            : t("事件記錄已清除", "Event flag cleared"),
          event ? "warning" : "success",
        ),
      ],
      [
        link(
          t("寫入設定", "Write setting"),
          Boolean(v.writeCompleted),
          String(v.value),
        ),
        link(
          t("依 W1C 規則", "Apply W1C"),
          Boolean(v.writeCompleted),
          String(v.value),
        ),
      ],
      "branches",
    );
  }
  if (v.lesson === 4) {
    const memory = v.target === "ram";
    return scene(
      t(
        "點選即寫入：RAM 與 LED 暫存器各自保留狀態，動畫顯示這次的寫入路徑。",
        "RAM and the LED register hold separate values. Each write animates the path to its target.",
      ),
      [
        node(
          "cpu",
          "CPU",
          v.writeCompleted
            ? t("已寫入：", "Wrote: ") + v.value
            : t("等待點選寫入", "Choose a write"),
          t("依目標選擇路徑", "Path depends on the target"),
        ),
        node(
          "ram",
          "RAM",
          t("目前值：", "Current value: ") + v.ram,
          t("0x1008 · 一般資料", "0x1008 · Ordinary data"),
          memory ? "active" : "muted",
        ),
        {
          ...node(
            "register",
            t("LED 暫存器", "LED register"),
            t("目前值：", "Current value: ") + v.led,
            t("0x2000 · 裝置介面", "0x2000 · Device interface"),
            memory ? "muted" : "active",
          ),
          lit: Boolean(v.led),
          badge: v.led ? t("LED 亮", "LED on") : t("LED 滅", "LED off"),
        },
      ],
      [
        link(
          memory ? t("選定 RAM", "RAM write") : t("未選取", "Inactive"),
          memory,
          String(v.value),
        ),
        link(
          memory ? t("未選取", "Inactive") : t("選定暫存器", "Register write"),
          !memory,
          String(v.value),
        ),
      ],
      "branches",
    );
  }
  if (v.lesson === 7) {
    const input = v.direction === "input";
    const pin = node(
      v.level ? "wave-high" : "wave-low",
      t("GPIO 接腳", "GPIO pin"),
      v.level + (v.level ? " · High" : " · Low"),
      t("邏輯電位 ≠ 有效狀態", "Level and active state are separate"),
      "active",
    );
    return scene(
      input
        ? t(
            "Input：訊號來自外部按鈕，CPU 讀取狀態。",
            "In input mode, the CPU reads the signal from the external button.",
          )
        : t(
            "Output：CPU 設定輸出電位，電路極性決定 LED 是否亮。",
            "In output mode, the CPU sets the level. The circuit polarity determines whether the LED lights.",
          ),
      input
        ? [
            {
              ...node(
                "button",
                t("外部按鈕", "External button"),
                v.pressed ? t("按下", "Pressed") : t("未按下", "Released"),
                t("提供外部訊號", "Provides the input signal"),
              ),
              lit: v.pressed,
            },
            pin,
            node(
              "cpu",
              t("CPU 讀取", "CPU reads"),
              v.active
                ? t("判斷：按下", "Reads as pressed")
                : t("判斷：未按下", "Reads as released"),
              t("依有效極性解讀", "Interprets the level using active polarity"),
              "success",
            ),
          ]
        : [
            node(
              "cpu",
              t("CPU 設定", "CPU sets"),
              t("輸出：", "Output: ") + v.level,
              t("先設定為 Output", "Pin is in output mode"),
            ),
            pin,
            {
              ...node(
                "led",
                "LED",
                v.active ? t("亮", "on") : t("滅", "off"),
                t("依電路有效極性", "Depends on circuit polarity"),
                v.active ? "success" : "muted",
              ),
              lit: v.active,
            },
          ],
      [
        link(
          input ? t("外部電位", "Input level") : t("設定輸出", "Set output"),
          true,
          String(v.level),
        ),
        link(
          input ? t("讀取狀態", "Read state") : t("電路反應", "LED response"),
          true,
          String(v.level),
        ),
      ],
    );
  }
  if (v.lesson === 2) {
    const bad = v.scenario === 2,
      noDisk = v.scenario === 1;
    return scene(
      t(
        "開機主線（時間順序）：觀察流程在哪裡受阻。",
        "Follow the boot sequence and see where it stops.",
      ),
      [
        node(
          "code",
          t("CPU 執行韌體", "CPU runs firmware"),
          bad
            ? t("必要韌體損壞", "Essential firmware is corrupt")
            : t("韌體可執行", "Firmware can run"),
          t("BIOS 是程式", "BIOS is software"),
          bad ? "warning" : "success",
        ),
        node(
          "ram",
          t("初始化硬體", "Initialize hardware"),
          bad
            ? t("早期初始化受阻", "Early initialization blocked")
            : t("RAM 等硬體就緒", "RAM and required hardware are ready"),
          bad
            ? t("無法完成必要準備", "Required setup cannot finish")
            : t("仍可能進入設定畫面", "Setup may be available"),
          bad ? "muted" : "success",
        ),
        node(
          "laptop",
          t("載入 OS", "Load the OS"),
          bad
            ? t("無法正常開機", "Normal boot is blocked")
            : noDisk
              ? t("找不到開機磁碟", "No boot drive found")
              : t("可以繼續啟動", "Boot can continue"),
          t("需要可用的開機目標", "Requires a usable boot target"),
          bad ? "muted" : noDisk ? "warning" : "success",
        ),
      ],
      [
        link(t("初始化", "Initialize"), !bad, "→", bad),
        link(
          t("交給載入器", "Pass to loader"),
          !bad && !noDisk,
          "→",
          bad || noDisk,
        ),
      ],
    );
  }
  if (v.lesson === 5) {
    const memory = v.scenario === 0,
      usb = v.scenario === 1;
    return scene(
      t(
        "硬體路徑：存取 RAM 的流量不必繞經 PCH。",
        "Compare the direct memory path with the path through the PCH.",
      ),
      [
        node(
          "cpu",
          "CPU",
          t("執行 BIOS / OS", "Runs firmware or OS code"),
          t("依目標走不同路徑", "Path depends on the target"),
        ),
        node(
          "ram",
          "RAM",
          memory
            ? t("正在存取主記憶體", "Accessing main memory")
            : t("這次未選取", "Not selected"),
          t("經 CPU 內的記憶體控制器", "Via the CPU memory controller"),
          memory ? "success" : "muted",
        ),
        node(
          memory ? "register" : usb ? "usb" : "pin",
          "PCH",
          memory
            ? t("這次不經 PCH", "PCH not used")
            : usb
              ? "USB Controller → USB"
              : t("GPIO Controller → 接腳", "GPIO controller → pin"),
          t("控制器整合於 PCH", "Controller inside the PCH"),
          memory ? "muted" : "success",
        ),
      ],
      [
        link(t("記憶體路徑", "Memory path"), memory),
        link(t("周邊路徑", "Peripheral path"), !memory),
      ],
      "branches",
    );
  }
  if (v.lesson === 6) {
    const available =
      (v.scenario === 0 ? v.firmwareDriver : v.osDriver) ?? true;
    const place =
      v.scenario === 0
        ? t("BIOS 畫面", "BIOS setup")
        : t("作業系統內", "Operating system");
    return scene(
      t(
        `現在比較的是${place}：使用下方這套程式處理同一個鍵盤。`,
        `Current environment: ${place}. Compare its support for the same keyboard.`,
      ),
      [
        node(
          "code",
          v.scenario
            ? t("OS 的驅動程式", "OS driver")
            : t("BIOS 的鍵盤支援", "BIOS keyboard support"),
          available
            ? t("CPU 執行支援程式", "CPU runs the support code")
            : t("缺少所需支援程式", "Required support is missing"),
          v.scenario
            ? t("OS 已接手裝置管理", "The OS manages the device")
            : t("尚未進入作業系統", "Before the OS starts"),
          available ? "active" : "warning",
        ),
        node(
          "register",
          t("USB 控制器", "USB controller"),
          t("同一個硬體電路", "Same hardware circuit"),
          available
            ? t("接收程式要求、處理通訊", "Handles USB communication")
            : t(
                "硬體仍在，軟體路徑中斷",
                "Hardware is present, but software support is missing",
              ),
          available ? "active" : "muted",
        ),
        node(
          "keyboard",
          t("USB 鍵盤", "USB keyboard"),
          t(
            `${place}${available ? "可取得輸入" : "無法取得輸入"}`,
            `${place}: ${available ? "input available" : "input unavailable"}`,
          ),
          t(
            "假設硬體正常，沒有其他支援途徑",
            "Assumes working hardware with no alternative input path",
          ),
          available ? "success" : "muted",
        ),
      ],
      [
        link(
          available
            ? t("設定 / 存取", "Access device")
            : t("缺少驅動", "Missing driver"),
          available,
          "•",
          !available,
        ),
        link(t("取得輸入", "Read input"), available),
      ],
    );
  }
  if (v.lesson === 9) {
    const sleep = v.closed && v.policy === "sleep";
    return scene(
      t(
        "相同闔蓋訊號，套用不同 OS 政策，結果也會不同。",
        "The same lid signal can produce different results under different OS policies.",
      ),
      [
        node(
          v.closed ? "closed-laptop" : "laptop",
          t("筆電螢幕", "Laptop lid"),
          v.closed ? t("已闔上", "Closed") : t("打開", "Open"),
          t("平台提供事件與狀態", "Platform reports the lid state"),
        ),
        node(
          "gear",
          t("OS 政策", "OS policy"),
          v.policy === "sleep"
            ? t("闔蓋時睡眠", "Sleep on close")
            : t("闔蓋時不動作", "Do nothing on close"),
          t("OS 決定如何回應", "The OS decides how to respond"),
        ),
        node(
          sleep ? "moon" : "laptop",
          t("模擬結果", "Simulated result"),
          sleep
            ? t("進入睡眠", "Goes to sleep")
            : t("繼續運作", "Keeps running"),
          t("省略完整睡眠 / 喚醒流程", "Simplified sleep and wake behavior"),
          sleep ? "muted" : "success",
        ),
      ],
      [
        link(t("通知狀態", "Report state")),
        link(t("套用政策", "Apply policy")),
      ],
    );
  }
  if (v.lesson === 10) {
    return scene(
      t(
        "角色與建置關係：規範定義規則，原始碼經平台整合後建置成映像。",
        "The specification sets the rules. Platform-specific source and settings build into a firmware image.",
      ),
      [
        node(
          "file",
          "UEFI",
          t("介面與行為規範", "Interface specification"),
          t("文件本身不能執行", "A document that defines behavior"),
        ),
        node(
          "code",
          "EDK2",
          t("實作所用的程式與工具", "Source code and build tools"),
          t("不是唯一的實作", "One toolkit for implementing UEFI"),
        ),
        node(
          "file",
          "BIOS Image",
          t("針對平台建置的成品", "Built firmware artifact"),
          t("仍須匹配目標平台", "Must match the target platform"),
        ),
      ],
      [
        link(t("依規範實作", "Implement"), false),
        link(t("建置成品", "Build image"), false),
      ],
    );
  }
  if (v.lesson === 11) {
    const match = v.board === v.config;
    return scene(
      t(
        "主機板接線配對：只有設定與接線吻合，裝置才取得預期電源。",
        "The device receives power when the firmware controls the pin wired to its power switch.",
      ),
      [
        node(
          "code",
          t("韌體設定", "Firmware setting"),
          t("啟用 GPIO ", "Enable GPIO ") + v.config,
        ),
        node(
          "pin",
          t("輸出接腳", "Output pin"),
          "GPIO " + v.config,
          t("韌體目前控制的接腳", "Pin controlled by firmware"),
        ),
        {
          ...node(
            "power",
            t("目標裝置", "Target device"),
            match
              ? t("已取得電源", "Power available")
              : t("沒有取得電源", "No power"),
            t("電源接在 GPIO ", "Power switch wired to GPIO ") + v.board,
            match ? "success" : "warning",
          ),
          lit: match,
        },
      ],
      [
        link(t("寫入設定", "Write setting")),
        link(
          match
            ? t("接線吻合", "Wiring matches")
            : t("接線不符", "Wiring mismatch"),
          match,
          "•",
          !match,
        ),
      ],
    );
  }
  return scene(
    t(
      "Package：組織程式碼、介面與資源；框內都不是實體硬體。",
      "A package organizes source code, interfaces, and resources.",
    ),
    [
      node(
        "code",
        "Module",
        t("有功能邊界的程式", "Unit of code with a defined job"),
      ),
      node(
        "code",
        "Library",
        t("共用函式實作", "Reusable function implementations"),
      ),
      node(
        "file",
        t("介面與資源", "Interfaces and resources"),
        t(
          "例如套件宣告與函式介面",
          "Package declarations and function interfaces",
        ),
      ),
    ],
    [],
    "package",
  );
}
export function updateBiosScene(
  root: HTMLElement,
  view: VisualScene,
  animate: boolean,
) {
  const diagram = root.querySelector<HTMLElement>("[data-scene]")!;
  diagram.dataset.animate = "false";
  diagram.dataset.layout = view.layout;
  diagram.querySelector("[data-caption]")!.textContent = view.caption;
  diagram
    .querySelector("[data-graphic]")!
    .setAttribute(
      "aria-label",
      view.nodes
        .map((n) => n.title + "：" + n.value + (n.badge ? "，" + n.badge : ""))
        .join("；"),
    );
  view.nodes.forEach((item, i) => {
    const element = diagram.querySelector<HTMLElement>(`[data-node="${i}"]`)!;
    element.dataset.tone = item.tone;
    element.dataset.lit = String(Boolean(item.lit));
    element
      .querySelector("use")!
      .setAttribute("href", `#bios-${root.dataset.lesson}-${item.icon}`);
    for (const key of ["title", "value", "detail"] as const)
      element.querySelector(`[data-node-${key}]`)!.textContent = item[key];
    const badge = element.querySelector<HTMLElement>("[data-badge]")!;
    badge.hidden = !item.badge;
    badge.querySelector("span")!.textContent = item.badge || "";
  });
  diagram.querySelectorAll<HTMLElement>("[data-link]").forEach((element, i) => {
    const edge = view.links[i];
    element.hidden = !edge;
    if (!edge) return;
    element.dataset.active = String(edge.active);
    element.dataset.blocked = String(Boolean(edge.blocked));
    element.querySelector("[data-link-label]")!.textContent = edge.label;
    element.querySelector("[data-packet]")!.textContent = edge.packet || "•";
  });
  if (animate) {
    void diagram.offsetWidth;
    diagram.dataset.animate = "true";
  }
}
