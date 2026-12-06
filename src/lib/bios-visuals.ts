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
export function biosScene(v: VisualInput): VisualScene {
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
      "相同寫入值，不同欄位規則：RW 保存設定；W1C 寫 1 清除、寫 0 保持。",
      [
        node(
          "cpu",
          "CPU 寫入",
          v.writeCompleted ? "兩個欄位各寫入 " + v.value : "尚未寫入",
          "比較兩次獨立寫入的效果",
        ),
        {
          ...node(
            "register",
            "RW 控制欄位",
            "目前值：" + rw,
            "設定值直接控制 LED",
          ),
          lit: Boolean(rw),
          badge: rw ? "LED 亮" : "LED 滅",
        },
        node(
          "register",
          "W1C 事件欄位",
          "目前值：" + event,
          event ? "硬體已記錄事件，尚未清除" : "事件記錄已清除",
          event ? "warning" : "success",
        ),
      ],
      [
        link("寫入設定", Boolean(v.writeCompleted), String(v.value)),
        link("依 W1C 規則", Boolean(v.writeCompleted), String(v.value)),
      ],
      "branches",
    );
  }
  if (v.lesson === 4) {
    const memory = v.target === "ram";
    return scene(
      "點選即寫入：RAM 與 LED 暫存器各自保留狀態，動畫顯示這次的寫入路徑。",
      [
        node(
          "cpu",
          "CPU",
          v.writeCompleted ? "已寫入：" + v.value : "等待點選寫入",
          "依目標選擇路徑",
        ),
        node(
          "ram",
          "RAM",
          "目前值：" + v.ram,
          "0x1008 · 一般資料",
          memory ? "active" : "muted",
        ),
        {
          ...node(
            "register",
            "LED 暫存器",
            "目前值：" + v.led,
            "0x2000 · 裝置介面",
            memory ? "muted" : "active",
          ),
          lit: Boolean(v.led),
          badge: v.led ? "LED 亮" : "LED 滅",
        },
      ],
      [
        link(memory ? "選定 RAM" : "未選取", memory, String(v.value)),
        link(memory ? "未選取" : "選定暫存器", !memory, String(v.value)),
      ],
      "branches",
    );
  }
  if (v.lesson === 7) {
    const input = v.direction === "input";
    const pin = node(
      v.level ? "wave-high" : "wave-low",
      "GPIO 接腳",
      v.level + (v.level ? " · High" : " · Low"),
      "邏輯電位 ≠ 有效狀態",
      "active",
    );
    return scene(
      input
        ? "Input：訊號來自外部按鈕，CPU 讀取狀態。"
        : "Output：CPU 設定輸出電位，電路極性決定 LED 是否亮。",
      input
        ? [
            {
              ...node(
                "button",
                "外部按鈕",
                v.pressed ? "按下" : "未按下",
                "提供外部訊號",
              ),
              lit: v.pressed,
            },
            pin,
            node(
              "cpu",
              "CPU 讀取",
              v.active ? "判斷：按下" : "判斷：未按下",
              "依有效極性解讀",
              "success",
            ),
          ]
        : [
            node("cpu", "CPU 設定", "輸出：" + v.level, "先設定為 Output"),
            pin,
            {
              ...node(
                "led",
                "LED",
                v.active ? "亮" : "滅",
                "依電路有效極性",
                v.active ? "success" : "muted",
              ),
              lit: v.active,
            },
          ],
      [
        link(input ? "外部電位" : "設定輸出", true, String(v.level)),
        link(input ? "讀取狀態" : "電路反應", true, String(v.level)),
      ],
    );
  }
  if (v.lesson === 2) {
    const bad = v.scenario === 2,
      noDisk = v.scenario === 1;
    return scene(
      "開機主線（時間順序）：觀察流程在哪裡受阻。",
      [
        node(
          "code",
          "CPU 執行韌體",
          bad ? "必要韌體損壞" : "韌體可執行",
          "BIOS 是程式",
          bad ? "warning" : "success",
        ),
        node(
          "ram",
          "初始化硬體",
          bad ? "早期初始化受阻" : "RAM 等硬體就緒",
          bad ? "無法完成必要準備" : "仍可能進入設定畫面",
          bad ? "muted" : "success",
        ),
        node(
          "laptop",
          "載入 OS",
          bad ? "無法正常開機" : noDisk ? "找不到開機磁碟" : "可以繼續啟動",
          "需要可用的開機目標",
          bad ? "muted" : noDisk ? "warning" : "success",
        ),
      ],
      [
        link("初始化", !bad, "→", bad),
        link("交給載入器", !bad && !noDisk, "→", bad || noDisk),
      ],
    );
  }
  if (v.lesson === 5) {
    const memory = v.scenario === 0,
      usb = v.scenario === 1;
    return scene(
      "硬體路徑：存取 RAM 的流量不必繞經 PCH。",
      [
        node("cpu", "CPU", "執行 BIOS / OS", "依目標走不同路徑"),
        node(
          "ram",
          "RAM",
          memory ? "正在存取主記憶體" : "這次未選取",
          "經 CPU 內的記憶體控制器",
          memory ? "success" : "muted",
        ),
        node(
          memory ? "register" : usb ? "usb" : "pin",
          "PCH",
          memory
            ? "這次不經 PCH"
            : usb
              ? "USB Controller → USB"
              : "GPIO Controller → 接腳",
          "控制器整合於 PCH",
          memory ? "muted" : "success",
        ),
      ],
      [link("記憶體路徑", memory), link("周邊路徑", !memory)],
      "branches",
    );
  }
  if (v.lesson === 6) {
    const available =
      (v.scenario === 0 ? v.firmwareDriver : v.osDriver) ?? true;
    const place = v.scenario === 0 ? "BIOS 畫面" : "作業系統內";
    return scene(
      `現在比較的是${place}：使用下方這套程式處理同一個鍵盤。`,
      [
        node(
          "code",
          v.scenario ? "OS 的驅動程式" : "BIOS 的鍵盤支援",
          available ? "CPU 執行支援程式" : "缺少所需支援程式",
          v.scenario ? "OS 已接手裝置管理" : "尚未進入作業系統",
          available ? "active" : "warning",
        ),
        node(
          "register",
          "USB 控制器",
          "同一個硬體電路",
          available ? "接收程式要求、處理通訊" : "硬體仍在，軟體路徑中斷",
          available ? "active" : "muted",
        ),
        node(
          "keyboard",
          "USB 鍵盤",
          `${place}${available ? "可取得輸入" : "無法取得輸入"}`,
          "假設硬體正常，沒有其他支援途徑",
          available ? "success" : "muted",
        ),
      ],
      [
        link(
          available ? "設定 / 存取" : "缺少驅動",
          available,
          "•",
          !available,
        ),
        link("取得輸入", available),
      ],
    );
  }
  if (v.lesson === 9) {
    const sleep = v.closed && v.policy === "sleep";
    return scene(
      "相同闔蓋訊號，套用不同 OS 政策，結果也會不同。",
      [
        node(
          v.closed ? "closed-laptop" : "laptop",
          "筆電螢幕",
          v.closed ? "已闔上" : "打開",
          "平台提供事件與狀態",
        ),
        node(
          "gear",
          "OS 政策",
          v.policy === "sleep" ? "闔蓋時睡眠" : "闔蓋時不動作",
          "OS 決定如何回應",
        ),
        node(
          sleep ? "moon" : "laptop",
          "模擬結果",
          sleep ? "進入睡眠" : "繼續運作",
          "省略完整睡眠 / 喚醒流程",
          sleep ? "muted" : "success",
        ),
      ],
      [link("通知狀態"), link("套用政策")],
    );
  }
  if (v.lesson === 10) {
    return scene(
      "角色與建置關係：規範定義規則，原始碼經平台整合後建置成映像。",
      [
        node("file", "UEFI", "介面與行為規範", "文件本身不能執行"),
        node("code", "EDK2", "實作所用的程式與工具", "不是唯一的實作"),
        node("file", "BIOS Image", "針對平台建置的成品", "仍須匹配目標平台"),
      ],
      [link("依規範實作", false), link("建置成品", false)],
    );
  }
  if (v.lesson === 11) {
    const match = v.board === v.config;
    return scene(
      "主機板接線配對：只有設定與接線吻合，裝置才取得預期電源。",
      [
        node("code", "韌體設定", "啟用 GPIO " + v.config),
        node("pin", "輸出接腳", "GPIO " + v.config, "韌體目前控制的接腳"),
        {
          ...node(
            "power",
            "目標裝置",
            match ? "已取得電源" : "沒有取得電源",
            "電源接在 GPIO " + v.board,
            match ? "success" : "warning",
          ),
          lit: match,
        },
      ],
      [
        link("寫入設定"),
        link(match ? "接線吻合" : "接線不符", match, "•", !match),
      ],
    );
  }
  return scene(
    "Package：組織程式碼、介面與資源；框內都不是實體硬體。",
    [
      node("code", "Module", "有功能邊界的程式"),
      node("code", "Library", "共用函式實作"),
      node("file", "介面與資源", "例如套件宣告與函式介面"),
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
