"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";

const contactUrl = "https://work.weixin.qq.com/kfid/kfc80f3cdf847a35988";
const previewUrls: Record<string, string> = {
  "DOM剥头皮专讲（3个月）": "https://mp.weixin.qq.com/s/aQcmxK6jDKVy0DHrPw9FYw",
  "订单流价格行为进阶（3个月）": "https://mp.weixin.qq.com/s/Ia1m17cYADbY__2cpDsZ0A",
  "本地网络优化服务": "https://weixin.qq.com/sph/AUkS4VBviU",
};

const options = [
  { id: "course", name: "DOM剥头皮专讲（3个月）", price: 2888, unit: "一次性" },
  { id: "advanced-course", name: "订单流价格行为进阶（3个月）", price: 4888, unit: "一次性" },
  { id: "indicator", name: "交易指标", price: 2000, unit: "一次性" },
  { id: "kyc-assistance", name: "KYC辅助", price: 423, unit: "一次性" },
  { id: "document-translation", name: "文件翻译服务（具备翻译资质）", price: 162, unit: "一次性" },
  { id: "network", name: "本地网络优化服务", price: 120, unit: "每月" },
  { id: "cloud", name: "交易云平台", price: 300, unit: "每月" },
] as const;

const optionNames = {
  course: ["DOM剥头皮专讲（3个月）", "DOM 剝頭皮專講（3 個月）", "DOM Scalping Intensive (3 Months)"],
  "advanced-course": ["订单流价格行为进阶（3个月）", "訂單流價格行為進階（3 個月）", "Advanced Order Flow & Price Action (3 Months)"],
  indicator: ["交易指标", "交易指標", "Trading Indicators"],
  "kyc-assistance": ["KYC辅助", "KYC 協助", "KYC Assistance"],
  "document-translation": ["文件翻译服务（具备翻译资质）", "文件翻譯服務（具備翻譯資格）", "Certified Document Translation"],
  network: ["本地网络优化服务", "本地網路最佳化服務", "Local Network Optimization"],
  cloud: ["交易云平台", "交易雲平台", "Trading Cloud Platform"],
} as const;

type OptionId = (typeof options)[number]["id"];
const formatPrice = (value: number) => `¥${value.toLocaleString("zh-CN")}`;

export function TrainingOptions() {
  const locale = useLocale();
  const languageIndex = locale === "en" ? 2 : locale === "zh-TW" ? 1 : 0;
  const tr = (cn: string, tw: string, en: string) => [cn, tw, en][languageIndex];
  const optionName = (id: OptionId) => optionNames[id][languageIndex];
  const detailTitles: Record<string, readonly string[]> = {
    "DOM剥头皮专讲（3个月）": optionNames.course,
    "订单流价格行为进阶（3个月）": optionNames["advanced-course"],
    "交易指标": optionNames.indicator,
    "KYC辅助": optionNames["kyc-assistance"],
    "文件翻译服务（具备翻译资质）": optionNames["document-translation"],
    "本地网络优化服务": optionNames.network,
    "交易云平台": optionNames.cloud,
    "学习软件安装": ["学习软件安装", "學習軟體安裝", "Trading Software Installation"],
  };
  const [selected, setSelected] = useState<OptionId[]>([]);
  const [computers, setComputers] = useState(0);
  const [showOrder, setShowOrder] = useState(false);
  const [detailName, setDetailName] = useState<string | null>(null);
  const [inviteCode, setInviteCode] = useState("");
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const totals = useMemo(() => {
    const upfront = options.reduce(
      (sum, option) =>
        selected.includes(option.id) && option.unit === "一次性"
          ? sum + option.price
          : sum,
      0,
    );
    const monthly = options.reduce(
      (sum, option) =>
        selected.includes(option.id) && option.unit === "每月"
          ? sum + option.price
          : sum,
      0,
    );
    const installation = computers * 666;
    return { upfront: upfront + installation, monthly, firstPayment: upfront + installation + monthly };
  }, [computers, selected]);

  function toggleOption(id: OptionId) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  async function exportConfigPoster() {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1600;
    const context = canvas.getContext("2d");
    if (!context) return;

    context.fillStyle = "#090b10";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#111722";
    context.fillRect(56, 56, canvas.width - 112, canvas.height - 112);

    try {
      const logo = document.createElement("img");
      logo.src = "/img/logo.png";
      await logo.decode();
      const scale = Math.min(100 / logo.naturalWidth, 100 / logo.naturalHeight);
      const width = logo.naturalWidth * scale;
      const height = logo.naturalHeight * scale;
      context.drawImage(logo, 92, 92 + (100 - height) / 2, width, height);
    } catch {
      // Keep the poster usable if the local logo cannot be loaded.
    }

    context.fillStyle = "#ffffff";
    context.font = "bold 46px Arial, sans-serif";
    context.fillText("YELUOH TRADING", 220, 155);
    context.fillStyle = "#aab4c4";
    context.font = "30px Arial, sans-serif";
    context.fillText(tr("服务配置单", "服務配置單", "Service Configuration"), 92, 270);
    context.fillText(`${tr("邀请码", "邀請碼", "Referral code")}: ${inviteCode.trim() || tr("未填写", "未填寫", "Not provided")}`, 92, 330);

    context.strokeStyle = "#303b4c";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(92, 380);
    context.lineTo(1108, 380);
    context.stroke();

    const posterItems = [
      ...options
        .filter((option) => selected.includes(option.id))
        .map((option) => `${optionName(option.id)}  ${formatPrice(option.price)}${option.unit === "每月" ? `/${tr("月", "月", "mo")}` : ""}`),
      ...(computers > 0 ? [`${detailTitles["学习软件安装"][languageIndex]} × ${computers}  ${formatPrice(computers * 666)}`] : []),
    ];
    context.fillStyle = "#ffffff";
    context.font = "32px Arial, sans-serif";
    let y = 455;
    for (const item of (posterItems.length ? posterItems : [tr("尚未选择服务", "尚未選擇服務", "No services selected")])) {
      context.fillText(item, 92, y, 1016);
      y += 74;
    }

    context.strokeStyle = "#303b4c";
    context.beginPath();
    context.moveTo(92, y + 12);
    context.lineTo(1108, y + 12);
    context.stroke();
    y += 85;
    context.fillStyle = "#aab4c4";
    context.font = "28px Arial, sans-serif";
    context.fillText(tr("首期金额", "首期金額", "First payment"), 92, y);
    context.fillStyle = "#ffffff";
    context.font = "bold 48px Arial, sans-serif";
    context.fillText(formatPrice(totals.firstPayment), 92, y + 66);
    if (totals.monthly > 0) {
      context.fillStyle = "#aab4c4";
      context.font = "28px Arial, sans-serif";
      context.fillText(`${tr("后续月费", "後續月費", "Monthly recurring")}: ${formatPrice(totals.monthly)}/${tr("月", "月", "mo")}`, 92, y + 130);
    }
    context.fillStyle = "#7e8ba0";
    context.font = "22px Arial, sans-serif";
    context.fillText(tr("最终服务内容与费用请联系客服确认", "最終服務內容與費用請聯絡客服確認", "Please contact support to confirm final services and pricing"), 92, 1450);

    canvas.toBlob((blob) => {
      if (!blob) return;
      setPosterUrl(URL.createObjectURL(blob));
    }, "image/png");
  }

  function downloadPoster() {
    if (!posterUrl) return;
      const link = document.createElement("a");
      link.href = posterUrl;
      link.download = "YELUOH-TRADING-service-config.png";
      link.click();
  }

  return (
    <>
      <aside aria-label="X 联系方式" className="fixed bottom-44 right-5 z-40 flex w-40 flex-col gap-3 rounded-2xl border border-border bg-background/95 p-3 text-foreground shadow-xl backdrop-blur">
        <h2 className="text-center text-sm font-semibold leading-5">我们会辅助和教导你</h2>
        <a href="https://x.com/khannan2000" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl border border-border px-2 py-2 text-xs transition-colors hover:bg-muted">
          <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background">X</span>
          <span className="truncate">@khannan2000</span>
        </a>
        <a href="https://x.com/chi32111" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/5 px-2 py-2 text-xs font-medium transition-colors hover:bg-primary/10">
          <Image src="/img/tools/X_logo.jpg" alt="" width={32} height={32} className="size-8 shrink-0 rounded-full object-cover" />
          <span className="truncate">@chi32111</span>
        </a>
      </aside>
      <main className="min-h-screen bg-background px-(--page-inline) pb-36 pt-28 text-foreground">
        <div className="mx-auto max-w-4xl">
          <p className="mb-3 text-sm font-medium tracking-[0.2em] text-primary">YELUOH TRADING</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{tr("服务选择", "服務選擇", "Choose Your Services")}</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">{tr("按需选择课程与配套服务，金额会实时汇总。价格单位为人民币（¥）。", "按需選擇課程與配套服務，金額會即時彙總。價格單位為人民幣（¥）。", "Choose courses and add-on services; your total updates automatically. Prices are in CNY (¥).")}</p>

          <div className="mt-8 flex flex-col gap-3 px-1 pt-2">
            {options.map((option) => {
              const checked = selected.includes(option.id);
              return (
                <div key={option.id} className={`service-slot w-full rounded-xl border p-4 transition-colors ${checked ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="font-medium leading-snug">{optionName(option.id)}</h2>
                      <p className="mt-1 text-lg font-semibold">{formatPrice(option.price)} <span className="text-xs font-normal text-muted-foreground">/ {option.unit === "每月" ? tr("月", "月", "month") : tr("一次性", "一次性", "one-time")}</span></p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button type="button" onClick={() => setDetailName(option.name)} className="rounded-lg border border-primary/40 bg-primary/5 px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/10">{tr("查看详情", "查看詳情", "View details")}</button>
                      <button type="button" aria-label={checked ? tr(`移除${optionName(option.id)}`, `移除${optionName(option.id)}`, `Remove ${optionName(option.id)}`) : tr(`添加${optionName(option.id)}`, `加入${optionName(option.id)}`, `Add ${optionName(option.id)}`)} aria-pressed={checked} onClick={() => toggleOption(option.id)} className={`flex size-10 items-center justify-center rounded-full border text-2xl leading-none transition-colors ${checked ? "border-primary bg-primary/10 text-primary" : "border-primary bg-primary text-primary-foreground hover:opacity-85"}`}>{checked ? "✓" : "+"}</button>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className={`service-slot w-full rounded-xl border p-4 transition-colors ${computers > 0 ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-medium leading-snug">{detailTitles["学习软件安装"][languageIndex]}</h2>
                  <p className="mt-1 text-lg font-semibold">{formatPrice(666)} <span className="text-xs font-normal text-muted-foreground">/ {tr("台电脑", "台電腦", "computer")}</span></p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <button type="button" onClick={() => setDetailName("学习软件安装")} className="rounded-lg border border-primary/40 bg-primary/5 px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/10">{tr("查看详情", "查看詳情", "View details")}</button>
                  <div className="flex items-center gap-2">
                    <button type="button" aria-label={tr("减少电脑数量", "減少電腦數量", "Decrease computer count")} onClick={() => setComputers((count) => Math.max(0, count - 1))} className="size-9 rounded-full border border-border">−</button>
                    <span className="min-w-6 text-center">{computers}</span>
                    <button type="button" aria-label={tr("增加电脑数量", "增加電腦數量", "Increase computer count")} onClick={() => setComputers((count) => count + 1)} className="size-10 rounded-full border border-primary bg-primary text-2xl leading-none text-primary-foreground">+</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 text-sm text-muted-foreground">{tr("一次性费用与月费分开计算；月费按月收取，可按需选配。", "一次性費用與月費分開計算；月費按月收取，可按需選配。", "One-time charges and recurring monthly fees are calculated separately.")}</p>
        </div>
      </main>

      <div className="fixed bottom-5 right-5 z-50 w-[min(22rem,calc(100vw-2.5rem))] rounded-2xl border border-border bg-background/95 p-4 shadow-2xl backdrop-blur">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">{tr("首期金额", "首期金額", "First payment")}</p>
            <p className="text-2xl font-semibold">{formatPrice(totals.firstPayment)}</p>
          </div>
          {totals.monthly > 0 && <p className="text-right text-xs text-muted-foreground">{tr("之后每月", "之後每月", "Then monthly")} {formatPrice(totals.monthly)}</p>}
        </div>
        <button type="button" onClick={() => setShowOrder(true)} className="w-full rounded-xl bg-primary px-4 py-3 font-medium text-primary-foreground transition-opacity hover:opacity-90">{tr("查看订单", "查看訂單", "Review order")}</button>
      </div>

      {showOrder && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" onClick={() => setShowOrder(false)}>
          <section role="dialog" aria-modal="true" aria-labelledby="order-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-md rounded-2xl border border-border bg-background p-6 text-foreground shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="order-title" className="text-xl font-semibold">{tr("订单金额", "訂單金額", "Order total")}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{tr("已选配项目的费用汇总", "已選配項目的費用總計", "Summary of selected options")}</p>
              </div>
              <button type="button" aria-label={tr("关闭订单明细", "關閉訂單明細", "Close order details")} onClick={() => setShowOrder(false)} className="rounded-md px-2 py-1 text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <div className="my-5 space-y-3 text-sm">
              {options.filter((option) => selected.includes(option.id)).map((option) => <div key={option.id} className="flex justify-between gap-4"><span>{optionName(option.id)}</span><span>{formatPrice(option.price)}{option.unit === "每月" ? `/${tr("月", "月", "mo")}` : ""}</span></div>)}
              {computers > 0 && <div className="flex justify-between gap-4"><span>{detailTitles["学习软件安装"][languageIndex]} × {computers}</span><span>{formatPrice(computers * 666)}</span></div>}
              <div className="border-t border-border pt-3 font-semibold">{tr("首期合计", "首期合計", "First payment total")} <span className="float-right">{formatPrice(totals.firstPayment)}</span></div>
              {totals.monthly > 0 && <div className="flex justify-between text-muted-foreground"><span>{tr("后续月费", "後續月費", "Recurring monthly")}</span><span>{formatPrice(totals.monthly)}/{tr("月", "月", "mo")}</span></div>}
            </div>
            <label className="mb-3 block text-sm font-medium" htmlFor="invite-code">{tr("邀请码", "邀請碼", "Referral code")}</label>
            <input id="invite-code" value={inviteCode} onChange={(event) => setInviteCode(event.target.value)} placeholder={tr("填写邀请码（选填）", "填寫邀請碼（選填）", "Enter referral code (optional)")} className="mb-3 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary" />
            <button type="button" onClick={exportConfigPoster} className="mb-3 w-full rounded-xl border border-border px-4 py-3 font-medium transition-colors hover:bg-muted">{tr("导出配置单", "匯出配置單", "Export configuration")}</button>
            <a href={contactUrl} target="_blank" rel="noopener noreferrer" className="block rounded-xl bg-primary px-4 py-3 text-center font-medium text-primary-foreground">{tr("联系客服确认并下单", "聯絡客服確認並下單", "Contact support to place order")}</a>
            <p className="mt-3 text-xs text-muted-foreground">{tr("此页面用于费用估算，最终订单与付款请联系客服确认。", "此頁面用於費用估算，最終訂單與付款請聯絡客服確認。", "This page provides an estimate. Contact support to confirm your order and payment.")}</p>
          </section>
        </div>
      )}

      {detailName && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" onClick={() => setDetailName(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="service-detail-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-md rounded-2xl border border-border bg-background p-6 text-foreground shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <h2 id="service-detail-title" className="text-xl font-semibold">{detailTitles[detailName]?.[languageIndex] ?? detailName}</h2>
              <button type="button" aria-label={tr("关闭详情", "關閉詳情", "Close details")} onClick={() => setDetailName(null)} className="rounded-md px-2 py-1 text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <div className="mt-5 rounded-xl bg-muted p-4 text-sm leading-6 text-muted-foreground">
              {detailName === "DOM剥头皮专讲（3个月）" ? (
                <>
                  <p className="mb-2 font-medium text-foreground">{tr("课程大纲", "課程大綱", "Course outline")}</p>
                  <ul className="list-inside list-disc space-y-1">
                    <li>{tr("流动性缺口", "流動性缺口", "Liquidity gaps")}</li>
                    <li>{tr("盘口节奏", "盤口節奏", "Order book rhythm")}</li>
                    <li>{tr("挂单变化", "掛單變化", "Limit order changes")}</li>
                    <li>{tr("进出场风控", "進出場風控", "Entry, exit & risk management")}</li>
                  </ul>
                </>
              ) : detailName === "订单流价格行为进阶（3个月）" ? (
                <>
                  <p className="mb-2 font-medium text-foreground">{tr("课程大纲", "課程大綱", "Course outline")}</p>
                  <ul className="list-inside list-disc space-y-1">
                    <li>{tr("流动性", "流動性", "Liquidity")}</li>
                    <li>{tr("吸收与衰竭", "吸收與衰竭", "Absorption & exhaustion")}</li>
                    <li>{tr("成交量分布", "成交量分布", "Volume profile")}</li>
                    <li>{tr("关键位置", "關鍵位置", "Key levels")}</li>
                    <li>{tr("执行和风控", "執行與風控", "Execution & risk management")}</li>
                  </ul>
                </>
              ) : detailName === "交易指标" ? (
                <ul className="list-inside list-disc space-y-1">
                  <li>ATAS 模板</li>
                  <li>TradingView {tr("关键位指标", "關鍵位指標", "key-level indicator")}</li>
                  <li>ATAS {tr("关键位指标", "關鍵位指標", "key-level indicator")}</li>
                  <li>ATAS {tr("趋势指标", "趨勢指標", "trend indicator")}</li>
                </ul>
              ) : detailName === "KYC辅助" ? (
                <p>{tr("辅助通过经纪商或者自营机构的 KYC 验证。", "協助通過經紀商或自營機構的 KYC 驗證。", "Assistance with KYC verification for brokers or prop firms.")}</p>
              ) : detailName === "文件翻译服务（具备翻译资质）" ? (
                <p>{tr("携带专业资质，可做各类证明。", "具備專業翻譯資格，可翻譯各類證明文件。", "Qualified translation service for a wide range of supporting documents.")}</p>
              ) : detailName === "本地网络优化服务" ? (
                <>
                  <p className="mb-2 font-medium text-foreground">{tr("使用前建议具备以下条件：", "使用前建議具備以下條件：", "Recommended prerequisites:")}</p>
                  <ol className="list-inside list-decimal space-y-2">
                    <li>{tr("家庭宽带建议办理至 2000 兆；如条件允许，可向运营商咨询专线宽带。", "家用寬頻建議升級至 2000 Mbps；如條件允許，可向電信業者詢問專線寬頻。", "A 2 Gbps home connection is recommended. If available, ask your ISP about a dedicated line.")}</li>
                    <li>{tr("使用超六类网线，并尽量采用有线连接。", "使用超六類網路線，並盡量採用有線連線。", "Use Cat 6A or better Ethernet cabling and prefer a wired connection.")}</li>
                    <li>{tr("使用性能稳定的电脑，建议近年配置；如条件允许，可专机专用。", "使用效能穩定的電腦，建議採用近年機種；如條件允許，可專機專用。", "Use a stable, relatively recent computer; a dedicated machine is preferable when possible.")}</li>
                  </ol>
                  <p className="mt-3">{tr("在合适的网络环境下，连接延迟可参考约 200 毫秒。实际结果会因所在地区、运营商线路、连接目标和使用时段而异，建议先实测。", "在合適的網路環境下，連線延遲可參考約 200 毫秒。實際結果會因所在地區、電信業者線路、連線目標與使用時段而異，建議先實測。", "Under suitable network conditions, latency may be around 200 ms. Actual results vary by location, ISP routing, destination and time of day; test your own connection first.")}</p>
                </>
              ) : detailName === "交易云平台" ? (
                <p>{tr("香港云电脑，连接上即可使用。提供专线优化，可预装需要的软件。", "香港雲端電腦，連線後即可使用。提供專線最佳化，也可預先安裝所需軟體。", "A Hong Kong cloud PC that is ready to use once connected, with optimized routing and optional software pre-installation.")}</p>
              ) : detailName === "学习软件安装" ? (
                <div className="space-y-4">
                  <div>
                    <p className="mb-1 font-medium text-foreground">{tr("可安装的订单流软件", "可安裝的訂單流軟體", "Order flow software available for installation")}</p>
                    <p>Jigsaw Daytradr、Bookmap、Deepchart</p>
                  </div>
                  <div>
                    <p className="mb-2 font-medium text-foreground">{tr("电脑最低配置", "電腦最低規格", "Minimum computer requirements")}</p>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[30rem] border-collapse text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-border text-foreground">
                            <th className="w-24 min-w-24 py-2 pr-3">{tr("硬件项目", "硬體項目", "Component")}</th>
                            <th className="py-2">{tr("最低配置要求", "最低規格要求", "Minimum requirements")}</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-border/60"><th className="w-24 min-w-24 py-2 pr-3 font-medium">{tr("处理器", "處理器", "Processor")}</th><td className="py-2">{tr("Intel Core i5-6600、i5-7500、i3-8100，或 AMD Ryzen 5 1600 及更新型号", "Intel Core i5-6600、i5-7500、i3-8100，或 AMD Ryzen 5 1600 及更新型號", "Intel Core i5-6600, i5-7500, i3-8100, AMD Ryzen 5 1600, or newer")}</td></tr>
                          <tr className="border-b border-border/60"><th className="w-24 min-w-24 py-2 pr-3 font-medium">{tr("内存", "記憶體", "Memory")}</th><td className="py-2">{tr("至少 8 GB RAM", "至少 8 GB RAM", "8 GB RAM minimum")}</td></tr>
                          <tr className="border-b border-border/60"><th className="w-24 min-w-24 py-2 pr-3 font-medium">{tr("存储空间", "儲存空間", "Storage")}</th><td className="py-2">{tr("至少 80 GB 可用磁盘空间", "至少 80 GB 可用磁碟空間", "80 GB available disk space or more")}</td></tr>
                          <tr className="border-b border-border/60"><th className="w-24 min-w-24 py-2 pr-3 font-medium">{tr("显卡", "顯示卡", "Video card")}</th><td className="py-2">{tr("兼容 DirectX 11 和 OpenGL 4.0，显存至少 4 GB。Heatmap 热力图渲染需要 Vulkan。", "相容 DirectX 11 和 OpenGL 4.0，顯示記憶體至少 4 GB。Heatmap 熱力圖渲染需要 Vulkan。", "DirectX 11 and OpenGL 4.0 compatible, with at least 4 GB VRAM. Vulkan is required for Heatmap rendering.")}</td></tr>
                          <tr className="border-b border-border/60"><th className="w-24 min-w-24 py-2 pr-3 font-medium">{tr("操作系统", "作業系統", "Operating system")}</th><td className="py-2">{tr("Windows 10 或更高版本", "Windows 10 或更新版本", "Windows 10 or later")}</td></tr>
                          <tr><th className="w-24 min-w-24 py-2 pr-3 font-medium">{tr("网络连接", "網路連線", "Internet")}</th><td className="py-2">{tr("最低 30 Mbps，推荐 100 Mbps 或更高", "最低 30 Mbps，建議 100 Mbps 或更高", "Minimum 30 Mbps; 100 Mbps or higher recommended")}</td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <p>{tr("【测试信息】", "【測試資訊】", "[Sample information]")}</p>
                  <p>{tr("此处为详情内容占位，请补充服务介绍、适用对象、交付内容及注意事项。", "此處為詳情內容佔位，請補充服務介紹、適用對象、交付內容及注意事項。", "Placeholder: add a service description, intended audience, deliverables and notes.")}</p>
                </>
              )}
            </div>
            {previewUrls[detailName] && (
              <a href={previewUrls[detailName]} target="_blank" rel="noopener noreferrer" className="mt-4 block w-full rounded-xl bg-primary px-4 py-3 text-center font-medium text-primary-foreground transition-opacity hover:opacity-90">{tr("试看", "試看", "Preview")}</a>
            )}
            <button type="button" onClick={() => setDetailName(null)} className="mt-5 w-full rounded-xl border border-border px-4 py-3 font-medium hover:bg-muted">{tr("关闭", "關閉", "Close")}</button>
          </section>
        </div>
      )}

      {posterUrl && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4" onClick={() => setPosterUrl(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="poster-preview-title" onClick={(event) => event.stopPropagation()} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-background p-5 text-foreground shadow-2xl">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 id="poster-preview-title" className="text-lg font-semibold">{tr("配置单预览", "配置單預覽", "Configuration preview")}</h2>
              <button type="button" aria-label={tr("关闭预览", "關閉預覽", "Close preview")} onClick={() => setPosterUrl(null)} className="rounded-md px-2 py-1 text-muted-foreground hover:text-foreground">✕</button>
            </div>
            {/* Generated preview image */}
            <img src={posterUrl} alt="YELUOH TRADING 服务配置单预览" className="mx-auto max-h-[65vh] w-auto rounded-lg border border-border object-contain" />
            <button type="button" onClick={downloadPoster} className="mt-4 w-full rounded-xl bg-primary px-4 py-3 font-medium text-primary-foreground">{tr("下载图片", "下載圖片", "Download image")}</button>
          </section>
        </div>
      )}
    </>
  );
}
