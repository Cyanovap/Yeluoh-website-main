"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { AccountOpeningButton } from "@/components/layout/account-opening-button";

const categories = ["CFD", "Futures", "PropFirms"] as const;

export function AccountCategorySlider() {
  const locale = useLocale();
  const language = locale === "en" ? "en" : locale === "zh-TW" ? "zh-TW" : "zh-CN";
  const text = (cn: string, tw: string, en: string) => language === "en" ? en : language === "zh-TW" ? tw : cn;
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]>("CFD");
  const activeIndex = categories.indexOf(activeCategory);

  return (
    <main className="min-h-screen bg-background px-(--page-inline) pb-16 pt-28 text-foreground">
      <div className="mx-auto max-w-4xl">
        <div role="tablist" aria-label={text("账户分类", "帳戶分類", "Account categories")} className="relative grid grid-cols-3 rounded-xl border border-border bg-card p-1">
          <span
            aria-hidden="true"
            className="absolute bottom-1 top-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-lg bg-primary transition-transform duration-300 ease-out"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              className={`relative z-10 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${activeCategory === category ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {category === "CFD" ? "CFD" : category === "Futures" ? text("期货", "期貨", "Futures") : text("自营机构", "自營機構", "Prop Firms")}
            </button>
          ))}
        </div>

        <section
          role="tabpanel"
          aria-label={activeCategory === "CFD" ? "CFD" : activeCategory === "Futures" ? text("期货", "期貨", "Futures") : text("自营机构", "自營機構", "Prop Firms")}
          className="mt-6 min-h-80 overflow-hidden rounded-2xl border border-border bg-card"
        >
          {activeCategory === "CFD" && (
            <>
              <div className="flex w-full justify-center bg-neutral-800 p-4 sm:p-6">
                <Image src="/img/tools/TMGM-v2.png" alt="TMGM" width={1080} height={540} sizes="(max-width: 768px) 100vw, 896px" className="h-auto w-full max-w-xl rounded-lg object-contain" priority />
              </div>
              <article className="space-y-7 p-6 leading-7 text-muted-foreground sm:p-8">
                <header>
                  <h2 className="text-2xl font-semibold text-foreground">TMGM</h2>
                  <p className="mt-1 text-lg">{text("全球多资产经纪商 · 全球金融市场", "全球多元資產經紀商 · 全球金融市場", "Global multi-asset broker · Global financial markets")}</p>
                </header>
                <p><strong className="text-foreground">TMGM（TradeMax Global Markets）</strong> {text("是一家提供全球金融市场差价合约（CFD）交易服务的国际经纪商品牌，业务涵盖外汇、贵金属、能源、股票、指数、加密货币及 ETF 等多个资产类别。", "是提供全球金融市場差價合約（CFD）交易服務的國際經紀商品牌，業務涵蓋外匯、貴金屬、能源、股票、指數、加密貨幣及 ETF 等多種資產類別。", "is an international brokerage brand offering contracts for difference (CFD) across global markets, including forex, precious metals, energy, shares, indices, cryptocurrencies and ETFs.")}</p>
                <p>{text("TMGM 的发展始于澳大利亚金融服务市场。集团相关实体分别在澳大利亚、瓦努阿图、塞舌尔和毛里求斯等司法管辖区开展业务，并根据不同实体的监管许可提供相应金融服务。", "TMGM 源自澳洲金融服務市場。集團相關實體分別在澳洲、瓦努阿圖、塞席爾及模里西斯等司法管轄區營運，並依各實體的監管許可提供相應金融服務。", "TMGM began in Australia's financial services market. Related group entities operate in jurisdictions including Australia, Vanuatu, Seychelles and Mauritius, providing services under the licenses held by each entity.")}</p>
                <p>{text("TMGM 致力于通过多元化金融产品、流动性接入、交易技术及专业交易平台，为全球交易者提供在线金融市场交易服务。", "TMGM 致力透過多元金融產品、流動性接入、交易技術及專業交易平台，為全球交易者提供線上金融市場交易服務。", "TMGM provides online market access to traders worldwide through a range of financial products, liquidity, trading technology and professional platforms.")}</p>

                <section className="space-y-5">
                  <h3 className="text-xl font-semibold text-foreground">{text("核心业务与服务", "核心業務與服務", "Key services")}</h3>
                  <div>
                    <h4 className="font-semibold text-foreground">{text("01. 全球多资产市场接入", "01. 全球多元資產市場接入", "01. Access to global multi-asset markets")}</h4>
                    <p>{text("TMGM 提供多个金融市场的 CFD 产品，交易者可通过单一账户参与不同资产类别的价格波动，主要包括：", "TMGM 提供多個金融市場的 CFD 產品，交易者可透過單一帳戶參與不同資產類別的價格波動，主要包括：", "TMGM offers CFDs across multiple financial markets, allowing clients to access price movements across asset classes through one account. Markets include:")}</p>
                    <ul className="ml-5 list-disc">
                      <li><strong className="text-foreground">Forex：</strong>{text("全球主要、次要及部分新兴市场货币对。", "全球主要、次要及部分新興市場貨幣對。", "major and minor currency pairs, plus selected emerging-market pairs.")}</li>
                      <li><strong className="text-foreground">{text("贵金属", "貴金屬", "Precious metals")}：</strong>{text("黄金、白银等贵金属。", "黃金、白銀等貴金屬。", "including gold and silver.")}</li>
                      <li><strong className="text-foreground">{text("指数", "指數", "Indices")}：</strong>S&amp;P 500、NASDAQ 100、DAX {text("等主要股票指数。", "等主要股票指數。", "and other major equity indices.")}</li>
                      <li><strong className="text-foreground">{text("能源", "能源", "Energy")}：</strong>{text("原油及其他能源相关产品。", "原油及其他能源相關產品。", "crude oil and other energy-related products.")}</li>
                      <li><strong className="text-foreground">{text("股票", "股票", "Shares")}：</strong>{text("全球主要上市公司的股票 CFD。", "全球主要上市公司的股票 CFD。", "share CFDs on major listed companies worldwide.")}</li>
                      <li><strong className="text-foreground">{text("加密货币", "加密貨幣", "Cryptocurrencies")}：</strong>{text("比特币及其他主流加密货币 CFD。", "比特幣及其他主流加密貨幣 CFD。", "CFDs on Bitcoin and other major cryptocurrencies.")}</li>
                      <li><strong className="text-foreground">ETFs：</strong>{text("部分交易所交易基金相关产品。", "部分交易所交易基金相關產品。", "selected exchange-traded fund products.")}</li>
                    </ul>
                    <p>{text("具体品种以所属账户实体及交易平台提供的产品列表为准。", "實際可交易品種以所屬帳戶實體及交易平台提供的產品清單為準。", "Available instruments depend on the account entity and the product list on the trading platform.")}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{text("02. 多元化交易账户", "02. 多元化交易帳戶", "02. A choice of account types")}</h4>
                    <p>{text("TMGM 提供不同类型的交易账户，以适应不同交易需求：", "TMGM 提供不同類型的交易帳戶，以配合不同交易需求：", "TMGM offers several account types for different trading needs:")}</p>
                    <ul className="ml-5 list-disc">
                      <li><strong className="text-foreground">Classic Account：</strong>{text("面向普通零售交易者，通常以点差作为主要交易成本。", "面向一般零售交易者，通常以點差作為主要交易成本。", "designed for retail traders, typically with spreads as the main trading cost.")}</li>
                      <li><strong className="text-foreground">Edge Account：</strong>{text("面向关注交易成本的交易者，通常采用较低点差加佣金的收费模式。", "面向重視交易成本的交易者，通常採用較低點差加佣金的收費模式。", "aimed at cost-conscious traders, typically combining lower spreads with commission.")}</li>
                      <li><strong className="text-foreground">Cent Account：</strong>{text("提供以美分为计价单位的账户选择，适合希望以较小资金规模交易的用户。", "提供以美分為計價單位的帳戶選項，適合希望以較小資金規模交易的使用者。", "offers an account denominated in cents for users who prefer to trade with smaller amounts.")}</li>
                    </ul>
                    <p>{text("不同账户在点差、佣金、杠杆、最低入金及可交易产品方面可能存在差异，具体以开户地区和所属实体的最新条款为准。", "不同帳戶在點差、佣金、槓桿、最低入金及可交易產品方面可能有所差異，請以開戶地區及所屬實體的最新條款為準。", "Spreads, commissions, leverage, minimum deposits and available products may vary by account. Check the current terms for your jurisdiction and account entity.")}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{text("03. 专业交易平台支持", "03. 專業交易平台支援", "03. Professional trading platforms")}</h4>
                    <p>{text("主要支持 MetaTrader 4（MT4）、MetaTrader 5（MT5）、TMGM App 及 Trading Central。不同地区、账户类型和服务可能支持不同平台或工具，请以开户时的可用选项为准。", "主要支援 MetaTrader 4（MT4）、MetaTrader 5（MT5）、TMGM App 及 Trading Central。不同地區、帳戶類型與服務可使用的平台或工具可能不同，請以開戶時提供的選項為準。", "Supported platforms and tools include MetaTrader 4 (MT4), MetaTrader 5 (MT5), the TMGM app and Trading Central. Availability varies by region, account type and service; confirm the options when opening an account.")}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{text("04. 流动性与交易执行技术", "04. 流動性與交易執行技術", "04. Liquidity and execution technology")}</h4>
                    <p>{text("TMGM 通过流动性提供商及交易技术基础设施，为客户提供市场报价与订单执行服务。其交易基础设施采用 OneZero 等技术解决方案，并结合流动性聚合及订单处理机制。实际报价与执行条件因账户、产品和市场情况而异。", "TMGM 透過流動性提供商及交易技術基礎設施，為客戶提供市場報價與訂單執行服務。其基礎設施採用 OneZero 等技術方案，並結合流動性聚合及訂單處理機制。實際報價與執行條件會因帳戶、產品及市場狀況而異。", "TMGM provides market pricing and order execution through liquidity providers and trading infrastructure. Its infrastructure uses solutions such as OneZero alongside liquidity aggregation and order processing. Actual pricing and execution conditions vary by account, product and market conditions.")}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{text("05. 全球监管与客户资金管理", "05. 全球監管與客戶資金管理", "05. Regulation and client funds")}</h4>
                    <p>{text("TMGM 集团相关实体在不同司法管辖区持有金融服务许可，官方披露包括：", "TMGM 集團相關實體在不同司法管轄區持有金融服務牌照，官方披露包括：", "Related TMGM entities hold financial services licenses in several jurisdictions. Disclosed licenses include:")}</p>
                    <ul className="ml-5 list-disc">
                      <li><strong className="text-foreground">ASIC：</strong>{text("澳大利亚证券和投资委员会；", "澳洲證券及投資委員會；", "Australian Securities and Investments Commission; ")}Trademax Australia Limited, AFSL 436416.</li>
                      <li><strong className="text-foreground">VFSC：</strong>{text("瓦努阿图金融服务委员会；", "瓦努阿圖金融服務委員會；", "Vanuatu Financial Services Commission; ")}Trademax Global Limited, registration no. 40356.</li>
                      <li><strong className="text-foreground">FSA：</strong>{text("塞舌尔金融服务管理局；", "塞席爾金融服務管理局；", "Seychelles Financial Services Authority; ")}Trademax Global Markets (SE) Limited, license SD224.</li>
                      <li><strong className="text-foreground">FSC Mauritius：</strong>{text("毛里求斯金融服务委员会；", "模里西斯金融服務委員會；", "Financial Services Commission Mauritius; ")}Trademax Global Markets (International) Pty Ltd, license GB22201012.</li>
                    </ul>
                    <p>{text("TMGM 官方披露其客户资金管理涉及独立账户安排及合作银行等机制。不同监管实体的客户保护标准、资金安排及适用法律并不完全相同，开户时应以实际签署的客户协议及所属实体监管文件为准。", "TMGM 官方表示，客戶資金管理涉及獨立帳戶安排及合作銀行等機制。不同監管實體的客戶保障標準、資金安排及適用法律各有不同，開戶時應以實際簽署的客戶協議及所屬實體監管文件為準。", "TMGM states that client funds are managed through arrangements including segregated accounts and partner banks. Client protections, fund arrangements and applicable laws differ between regulated entities. Refer to your account agreement and the regulatory documents of the entity serving you.")}</p>
                  </div>
                </section>

                <section>
                  <h3 className="mb-3 text-xl font-semibold text-foreground">{text("适合哪些交易者？", "適合哪些交易者？", "Who may find TMGM suitable?")}</h3>
                  <ul className="ml-5 list-disc">
                    <li>{text("希望交易 XAUUSD 黄金、XAGUSD 白银等贵金属产品的交易者。", "希望交易 XAUUSD 黃金、XAGUSD 白銀等貴金屬產品的交易者。", "Traders interested in precious metals such as XAUUSD gold and XAGUSD silver.")}</li>
                    <li>{text("关注 NASDAQ 100、S&amp;P 500 等全球主要指数的交易者。", "關注 NASDAQ 100、S&amp;P 500 等全球主要指數的交易者。", "Traders following major indices such as NASDAQ 100 and S&P 500.")}</li>
                    <li>{text("需要同时参与外汇、指数及商品市场的多资产交易者。", "希望同時參與外匯、指數及商品市場的多元資產交易者。", "Multi-asset traders seeking access to forex, indices and commodities.")}</li>
                    <li>{text("使用 MT4、MT5 进行技术分析和自动化交易的交易者。", "使用 MT4、MT5 進行技術分析及自動化交易的交易者。", "Traders using MT4 or MT5 for technical analysis and automated trading.")}</li>
                    <li>{text("希望通过 CFD 产品参与全球金融市场价格波动的个人交易者。", "希望透過 CFD 產品參與全球金融市場價格波動的個人交易者。", "Individual traders seeking exposure to global market price movements through CFDs.")}</li>
                  </ul>
                </section>

                <section>
                  <h3 className="mb-3 text-xl font-semibold text-foreground">{text("官方信息", "官方資訊", "Company information")}</h3>
                  <ul className="space-y-1">
                    <li>{text("官方品牌", "官方品牌", "Brand")}: TMGM</li>
                    <li>{text("品牌所属集团", "品牌所屬集團", "Group")}: TradeMax Group</li>
                    <li>{text("澳大利亚实体", "澳洲實體", "Australian entity")}: Trademax Australia Limited</li>
                    <li>{text("澳大利亚 AFSL", "澳洲 AFSL", "Australian AFSL")}: 436416</li>
                  </ul>
                </section>

                <aside className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
                  <strong className="text-foreground">{text("风险提示：", "風險提示：", "Risk warning: ")}</strong>{text("CFD 和外汇保证金交易具有较高风险，杠杆可能放大盈利与亏损，投资者可能损失全部甚至超过初始投入的资金。CFD 不代表持有相关股票、商品或其他标的资产。交易者应充分了解产品机制、杠杆、点差、隔夜费用及所属监管实体的客户协议。相关服务并非在所有国家和地区均可提供。", "CFD 及外匯保證金交易風險較高，槓桿可能放大盈虧，投資者可能損失全部甚至超過初始投入的資金。CFD 不代表持有相關股票、商品或其他標的資產。交易者應充分了解產品機制、槓桿、點差、隔夜費用及所屬監管實體的客戶協議。相關服務並非在所有國家和地區提供。", "CFDs and leveraged forex trading carry significant risk. Leverage can magnify gains and losses, and you may lose all or more than your initial investment. CFDs do not give you ownership of the underlying assets. Understand the product, leverage, spreads, overnight fees and the terms of the entity serving your account. Services may not be available in all jurisdictions.")}
                </aside>
              </article>
            </>
          )}
          {activeCategory === "Futures" && (
            <div className="p-6 sm:p-8">
              <div className="mb-8 flex justify-center rounded-xl bg-neutral-800 p-5">
                <Image src="/img/exchange-logo/wordmark/AMP.png" alt="AMP Futures" width={480} height={120} className="h-auto max-h-24 w-full max-w-sm object-contain" />
              </div>
              <article className="space-y-7 leading-7 text-muted-foreground">
                <header>
                  <h2 className="text-2xl font-semibold text-foreground">AMP Futures</h2>
                  <p className="mt-1 text-lg">{text("美国专业期货经纪商 · 全球期货市场交易服务", "美國專業期貨經紀商 · 全球期貨市場交易服務", "U.S. futures broker · Global futures market access")}</p>
                </header>
                <p><strong className="text-foreground">AMP Futures（AMP Global Clearing, LLC）</strong> {text("是一家总部位于美国芝加哥的期货经纪与清算服务机构，成立于 2010 年，专注于为个人交易者、专业交易团队、Introducing Brokers（IB）及相关交易技术服务商提供期货市场交易接入与清算服务。", "是總部位於美國芝加哥的期貨經紀與清算服務機構，成立於 2010 年，專為個人交易者、專業交易團隊、介紹經紀商（IB）及相關交易技術服務商提供期貨市場接入與清算服務。", "is a futures brokerage and clearing firm headquartered in Chicago, founded in 2010. It provides futures market access and clearing services for individual traders, professional trading teams, introducing brokers (IBs) and trading technology providers.")}</p>
                <p>{text("作为美国注册的 Futures Commission Merchant（FCM），AMP Global Clearing LLC 受美国商品期货交易委员会（CFTC）监管，并为美国国家期货协会（NFA）会员，NFA 注册编号：0412490。", "AMP Global Clearing LLC 為美國註冊期貨佣金商（FCM），受美國商品期貨交易委員會（CFTC）監管，並為美國期貨業協會（NFA）會員，NFA 註冊編號：0412490。", "AMP Global Clearing LLC is a U.S.-registered Futures Commission Merchant (FCM), regulated by the Commodity Futures Trading Commission (CFTC) and a member of the National Futures Association (NFA), registration no. 0412490.")}</p>
                <p>{text("同时，AMP 是 CME Group 旗下 CME、CBOT、COMEX 和 NYMEX 等交易所的清算会员，为客户参与美国主要期货市场提供经纪及清算服务。", "AMP 亦為 CME Group 旗下 CME、CBOT、COMEX 及 NYMEX 等交易所的清算會員，為客戶參與美國主要期貨市場提供經紀及清算服務。", "AMP is also a clearing member of CME Group exchanges including CME, CBOT, COMEX and NYMEX, providing brokerage and clearing services for access to major U.S. futures markets.")}</p>

                <section>
                  <h3 className="mb-4 text-xl font-semibold text-foreground">{text("核心业务与服务", "核心業務與服務", "Key services")}</h3>
                  <div className="space-y-5">
                    <div>
                      <h4 className="font-semibold text-foreground">{text("01. 全球期货市场接入", "01. 全球期貨市場接入", "01. Global futures market access")}</h4>
                      <p>{text("AMP 为客户提供多个主流期货交易所的市场接入服务，涵盖：", "AMP 為客戶提供多個主要期貨交易所的市場接入服務，涵蓋：", "AMP provides access to several major futures exchanges, including:")}</p>
                      <ul className="ml-5 list-disc">
                        <li>{text("CME：股指期货、利率期货、外汇期货等", "CME：股價指數期貨、利率期貨、外匯期貨等", "CME: equity index, interest rate and currency futures")}</li>
                        <li>{text("CBOT：国债、农产品等期货", "CBOT：美國國債、農產品等期貨", "CBOT: U.S. Treasury and agricultural futures")}</li>
                        <li>{text("COMEX：黄金、白银、铜等金属期货", "COMEX：黃金、白銀、銅等金屬期貨", "COMEX: metals futures, including gold, silver and copper")}</li>
                        <li>{text("NYMEX：原油、天然气等能源期货", "NYMEX：原油、天然氣等能源期貨", "NYMEX: energy futures, including crude oil and natural gas")}</li>
                        <li>{text("其他国际市场：包括 EUREX、ICE、HKEX、SGX 等，具体取决于所选数据源及产品支持情况。", "其他國際市場：包括 EUREX、ICE、HKEX、SGX 等，實際支援情況取決於所選數據源及產品。", "Other international markets may include EUREX, ICE, HKEX and SGX, depending on the selected data feed and product availability.")}</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{text("02. 多数据源与交易技术支持", "02. 多種數據源與交易技術支援", "02. Data feeds and trading technology")}</h4>
                      <p>{text("AMP 支持多种主流交易数据与连接服务，交易者可根据交易系统和技术需求选择数据接入方案：", "AMP 支援多種主流交易數據與連線服務，交易者可依交易系統及技術需求選擇數據接入方案：", "AMP supports several major market data and connection services. Traders can choose a feed based on their systems and technical needs:")}</p>
                      <ul className="ml-5 list-disc">
                        <li><strong className="text-foreground">Rithmic：</strong>{text("适用于专业期货交易、订单流分析及交易执行。", "適用於專業期貨交易、訂單流分析及交易執行。", "used for professional futures trading, order flow analysis and execution.")}</li>
                        <li><strong className="text-foreground">CQG：</strong>{text("提供行情、交易连接及相关技术服务。", "提供市場數據、交易連線及相關技術服務。", "provides market data, trading connectivity and related technology services.")}</li>
                        <li><strong className="text-foreground">Trading Technologies（TT）：</strong>{text("面向专业交易者的交易技术与执行平台。", "為專業交易者提供交易技術及執行平台。", "a trading technology and execution platform for professional traders.")}</li>
                        <li><strong className="text-foreground">Teton：</strong>{text("适用于 Sierra Chart 交易生态。", "適用於 Sierra Chart 交易生態系統。", "integrates with the Sierra Chart trading ecosystem.")}</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{text("03. 丰富的专业交易终端", "03. 多元專業交易平台", "03. Professional trading platforms")}</h4>
                      <p>{text("AMP 支持多种第三方交易软件，交易者可按自身交易风格选择分析与执行环境，包括但不限于：", "AMP 支援多種第三方交易軟體，交易者可依自身交易風格選擇分析及執行環境，包括但不限於：", "AMP supports a range of third-party trading platforms. Traders can choose an analysis and execution environment to suit their style, including:")}</p>
                      <p>ATAS、Sierra Chart、Quantower、Jigsaw / daytradr、Trading Technologies、MultiCharts、MetaTrader 5、TradingView。</p>
                      <p>{text("不同软件支持的数据源、交易功能及费用可能有所区别。", "不同軟體支援的數據源、交易功能及費用可能有所不同。", "Supported data feeds, trading features and fees vary by platform.")}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{text("04. 透明的交易成本结构", "04. 透明的交易成本結構", "04. Transparent trading costs")}</h4>
                      <p>{text("交易成本通常由经纪佣金、交易所费用、清算费用、NFA 费用、行情订阅费用及可能产生的平台或数据连接费用组成。交易者可根据合约品种、数据源和交易平台选择适合自己的成本方案。", "交易成本通常包括經紀佣金、交易所費用、清算費、NFA 費用、行情訂閱費，以及可能產生的平台或數據連線費。交易者可依合約、數據源及交易平台選擇合適的成本方案。", "Trading costs may include broker commission, exchange and clearing fees, NFA fees, market data subscriptions, and platform or connectivity charges. Costs depend on the contract, data feed and platform selected.")}</p>
                      <p>{text("AMP 表示不收取常规账户闲置费及账户维护费；开户前请核对最新费用表。", "AMP 表示一般不收取帳戶閒置費及帳戶維護費；開戶前請查閱最新費用表。", "AMP states that it does not charge standard inactivity or account maintenance fees. Check the latest fee schedule before opening an account.")}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{text("05. 国际客户服务", "05. 國際客戶服務", "05. International client support")}</h4>
                      <p>{text("AMP 提供交易及技术支持，并设有多语言客户服务体系。客户可通过 AMP 官方客户门户管理账户、查看账户报表、处理资金相关事务及管理交易服务。", "AMP 提供交易及技術支援，並設有多語言客戶服務。客戶可透過 AMP 官方客戶入口管理帳戶、查看報表、處理資金事宜及管理交易服務。", "AMP provides trading and technical support, with multilingual client service. Clients can use the AMP client portal to manage accounts, view statements, handle funding matters and manage trading services.")}</p>
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="mb-3 text-xl font-semibold text-foreground">{text("适合哪些交易者？", "適合哪些交易者？", "Who may find AMP suitable?")}</h3>
                  <p>{text("AMP Futures 尤其适合希望直接参与美国期货市场，并且对交易基础设施有一定要求的交易者：", "AMP Futures 尤其適合希望直接參與美國期貨市場，且對交易基礎設施有一定要求的交易者：", "AMP Futures may suit traders who want direct access to U.S. futures markets and have specific trading infrastructure needs:")}</p>
                  <ul className="ml-5 list-disc">
                    <li>{text("希望交易 ES、NQ、GC、CL 等主流期货合约的个人交易者。", "希望交易 ES、NQ、GC、CL 等主要期貨合約的個人交易者。", "Individual traders interested in major futures such as ES, NQ, GC and CL.")}</li>
                    <li>{text("使用 Footprint、Volume Profile、DOM、Heatmap 等工具进行订单流分析的交易者。", "使用 Footprint、Volume Profile、DOM、Heatmap 等工具進行訂單流分析的交易者。", "Order flow traders using tools such as Footprint, Volume Profile, DOM and Heatmap.")}</li>
                    <li>{text("需要 Rithmic、CQG 或 TT 数据连接的专业交易者。", "需要 Rithmic、CQG 或 TT 數據連線的專業交易者。", "Professional traders who need Rithmic, CQG or TT connectivity.")}</li>
                    <li>{text("希望将行情分析与实际交易执行分离的交易系统使用者。", "希望將行情分析與實際交易執行分開的交易系統使用者。", "Users of trading systems that separate market analysis from order execution.")}</li>
                    <li>{text("对交易成本、数据质量和交易终端有较高要求的交易者。", "對交易成本、數據品質及交易平台有較高要求的交易者。", "Traders with demanding requirements for costs, data quality and trading platforms.")}</li>
                  </ul>
                </section>

                <section>
                  <h3 className="mb-3 text-xl font-semibold text-foreground">{text("官方信息", "官方資訊", "Company information")}</h3>
                  <ul className="space-y-1">
                    <li>{text("官方网站", "官方網站", "Website")}: <a className="text-primary underline" href="https://www.ampfutures.com/" target="_blank" rel="noopener noreferrer">ampfutures.com</a></li>
                    <li>{text("公司名称", "公司名稱", "Company")}: AMP Global Clearing, LLC</li>
                    <li>{text("总部", "總部", "Headquarters")}: 221 N. LaSalle Street, 25th Floor, Chicago, IL 60601, USA</li>
                    <li>NFA ID：0412490</li>
                  </ul>
                </section>

                <aside className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
                  <strong className="text-foreground">{text("风险提示：", "風險提示：", "Risk warning: ")}</strong>{text("期货交易具有较高风险，可能导致全部甚至超过初始投入的资金损失。交易者应充分了解合约规则、保证金要求、行情数据费用及相关交易风险，并在开户前确认自身是否符合 AMP 的开户资格及适用要求。", "期貨交易風險較高，可能導致全部甚至超過初始投入的資金損失。交易者應充分了解合約規則、保證金要求、行情數據費用及相關交易風險，並在開戶前確認自身是否符合 AMP 的開戶資格及適用要求。", "Futures trading carries substantial risk and may result in losses equal to or greater than your initial investment. Understand contract rules, margin requirements, market data fees and other risks, and confirm your eligibility to open an AMP account before applying.")}
                </aside>
              </article>
            </div>
          )}
          {activeCategory === "PropFirms" && (
            <>
              <div className="flex w-full justify-center bg-muted p-4 sm:p-6">
                <Image
                  src="/img/tools/earn2trade.png"
                  alt="Earn2Trade"
                  width={1080}
                  height={540}
                  sizes="(max-width: 768px) 100vw, 896px"
                  className="h-auto w-full max-w-xl rounded-lg object-contain"
                  priority
                />
              </div>
              <article className="space-y-7 p-6 leading-7 text-muted-foreground sm:p-8">
                <header>
                  <h2 className="text-2xl font-semibold text-foreground">Earn2Trade</h2>
                  <p className="mt-1 text-lg">{text("期货交易员培养与资金评估平台 · 期货交易员发展", "期貨交易員培育與資金評估平台 · 期貨交易員發展", "Futures trader development and funding evaluation")}</p>
                </header>
                <p><strong className="text-foreground">Earn2Trade</strong> {text("是一家成立于 2016 年的美国期货交易教育与交易员评估公司，总部位于美国怀俄明州 Sheridan，专注于期货交易教育、交易能力评估及交易员职业发展。", "是成立於 2016 年的美國期貨交易教育與交易員評估公司，總部位於美國懷俄明州 Sheridan，專注於期貨交易教育、交易能力評估及交易員職涯發展。", "is a U.S. futures trading education and trader evaluation company founded in 2016 and headquartered in Sheridan, Wyoming. It focuses on futures education, trading assessments and trader career development.")}</p>
                <p>{text("Earn2Trade 通过系统化的交易评估项目，为希望进入专业期货交易领域的交易者提供能力验证机制。交易者需要在模拟市场环境中完成指定盈利目标，并遵守风险管理、最大回撤、每日亏损及交易一致性等规则。", "Earn2Trade 透過系統化評估計畫，為有志進入專業期貨交易領域的交易者提供能力驗證機制。交易者須在模擬市場達成指定獲利目標，並遵守風險管理、最大回撤、每日虧損及交易一致性等規則。", "Earn2Trade offers structured evaluations for traders seeking to enter professional futures trading. Candidates must meet profit targets in a simulated market while following risk, maximum drawdown, daily loss and consistency rules.")}</p>
                <p>{text("通过评估并完成审核后，符合条件的交易者可进入后续资金交易阶段。根据合作机构及账户安排，可能获得 LiveSim® 模拟资金交易账户或 Live 实盘交易账户，并依相应协议参与利润分配。LiveSim® 为模拟交易环境，但符合条件的交易利润可以申请提现。", "通過評估並完成審核後，符合資格的交易者可進入後續資金交易階段。依合作機構及帳戶安排，可能取得 LiveSim® 模擬資金帳戶或 Live 實盤帳戶，並依相關協議參與利潤分配。LiveSim® 為模擬交易環境，符合條件的交易利潤可申請提領。", "After passing the evaluation and review, eligible traders may advance to a funded stage. Depending on partner and account arrangements, they may receive a LiveSim® simulated account or a Live brokerage account, with profit sharing governed by the applicable agreement. LiveSim® is simulated, though eligible profits may be withdrawn under the program terms.")}</p>

                <section className="space-y-5">
                  <h3 className="text-xl font-semibold text-foreground">{text("核心业务与服务", "核心業務與服務", "Key programs and services")}</h3>
                  <div>
                    <h4 className="font-semibold text-foreground">{text("01. Trader Career Path® —— 交易员职业发展计划", "01. Trader Career Path® —— 交易員職涯發展計畫", "01. Trader Career Path® — Trader development program")}</h4>
                    <p>{text("Trader Career Path 是 Earn2Trade 的核心评估项目之一，面向希望逐步建立交易能力并扩大交易规模的交易者。评估账户起始规模包括 $25,000、$50,000 和 $100,000。通过评估后可依项目要求逐步晋级；TCP50 和 TCP100 的增长计划最高可达 $400,000，TCP25 最高为 $200,000。该项目强调长期表现、风险控制和交易纪律。", "Trader Career Path 是 Earn2Trade 的核心評估計畫之一，適合希望逐步建立交易能力並擴大交易規模的交易者。評估帳戶規模包括 $25,000、$50,000 及 $100,000。通過後可依計畫要求逐步晉級；TCP50 與 TCP100 最高可達 $400,000，TCP25 最高為 $200,000。計畫重視長期表現、風險控制與交易紀律。", "Trader Career Path is a core Earn2Trade evaluation for traders seeking to build skills and scale gradually. Evaluation account sizes start at $25,000, $50,000 and $100,000. Successful candidates may advance under program rules; TCP50 and TCP100 growth plans can reach $400,000, while TCP25 can reach $200,000. The program emphasizes long-term performance, risk control and discipline.")}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{text("02. The Gauntlet Mini™ —— 期货交易能力评估", "02. The Gauntlet Mini™ —— 期貨交易能力評估", "02. The Gauntlet Mini™ — Futures trading evaluation")}</h4>
                    <p>{text("Gauntlet Mini 是另一项主要评估计划，可选评估账户规模包括 $50,000、$100,000、$150,000 和 $200,000。交易者需要在规定风险参数内达到相应盈利目标，通过评估后可进入与所选账户规模相对应的后续交易阶段。", "Gauntlet Mini 是另一項主要評估計畫，帳戶規模可選 $50,000、$100,000、$150,000 及 $200,000。交易者須在指定風險參數內達成獲利目標，通過評估後可進入與所選帳戶規模相對應的後續階段。", "Gauntlet Mini is another major evaluation, with account sizes of $50,000, $100,000, $150,000 and $200,000. Traders must meet the profit target within the stated risk parameters to advance to the stage associated with their selected account size.")}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{text("03. 专业期货市场交易", "03. 專業期貨市場交易", "03. Exchange-listed futures")}</h4>
                    <p>{text("评估项目专注于交易所上市期货产品，覆盖 CME（股指、利率及外汇期货）、CBOT（国债及农产品期货）、COMEX（黄金、白银及其他金属期货）、NYMEX（原油、天然气及能源期货）。支持品种包括 ES、NQ、YM、RTY、GC、SI、CL 等，具体以项目允许的合约列表为准。项目不提供股票、外汇现货、加密货币现货及 CFD 交易。", "評估計畫專注於交易所上市期貨產品，涵蓋 CME（股價指數、利率及外匯期貨）、CBOT（美國國債及農產品期貨）、COMEX（黃金、白銀及其他金屬期貨）、NYMEX（原油、天然氣及能源期貨）。支援品種包括 ES、NQ、YM、RTY、GC、SI、CL 等，實際以計畫允許的合約清單為準。計畫不提供股票、外匯現貨、加密貨幣現貨或 CFD 交易。", "The evaluation focuses on exchange-listed futures at CME (equity index, interest rate and currency futures), CBOT (Treasury and agricultural futures), COMEX (gold, silver and other metals) and NYMEX (crude oil, natural gas and energy). Supported contracts include ES, NQ, YM, RTY, GC, SI and CL, subject to the program's current contract list. Stocks, spot forex, spot crypto and CFDs are not offered.")}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{text("04. 多种专业交易平台", "04. 多種專業交易平台", "04. Professional trading platforms")}</h4>
                    <p>{text("支持的主流期货交易平台及行情连接方案包括 NinjaTrader、Tradovate、Rithmic / R Trader Pro、TradingView、Finamark、BlackArrow、ATAS、DeepCharts 和 dxFeed。不同账户阶段及数据连接方案支持的平台可能有所区别。", "支援的主要期貨交易平台及行情連線方案包括 NinjaTrader、Tradovate、Rithmic / R Trader Pro、TradingView、Finamark、BlackArrow、ATAS、DeepCharts 及 dxFeed。不同帳戶階段及數據連線方案支援的平台可能有所不同。", "Supported futures platforms and data connections include NinjaTrader, Tradovate, Rithmic / R Trader Pro, TradingView, Finamark, BlackArrow, ATAS, DeepCharts and dxFeed. Availability may vary by account stage and data connection.")}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{text("05. 交易员资金计划与利润分配", "05. 交易員資金計畫與利潤分配", "05. Funding plans and profit sharing")}</h4>
                    <p>{text("完成评估并符合要求后，可进入后续资金交易阶段。根据账户类型及合作机构安排，交易者可能获得 LiveSim® 或 Live 账户。LiveSim® 是模拟交易环境，根据项目协议结算符合条件的交易利润；Live 是使用实际交易资本的真实市场交易账户。利润提取、分成比例、申请条件、结算周期及支付方式均以实际账户协议为准。", "完成評估並符合要求後，可進入後續資金交易階段。依帳戶類型及合作機構安排，交易者可能取得 LiveSim® 或 Live 帳戶。LiveSim® 為模擬交易環境，符合條件的交易利潤依計畫協議結算；Live 則是真實市場交易帳戶，使用實際交易資金。提領利潤、分成比例、申請條件、結算週期及付款方式均以實際帳戶協議為準。", "After meeting the evaluation requirements, traders may advance to a funded stage. Depending on the account type and partner arrangement, they may receive a LiveSim® or Live account. LiveSim® is simulated and eligible trading profits are settled under the program agreement; Live accounts trade in real markets using actual capital. Withdrawals, profit splits, eligibility, settlement schedules and payment methods are governed by the applicable account agreement.")}</p>
                  </div>
                </section>

                <section>
                  <h3 className="mb-3 text-xl font-semibold text-foreground">{text("交易评估体系", "交易評估制度", "Evaluation rules")}</h3>
                  <p>{text("评估会考察盈利能力、交易风险与纪律，主要包括：", "評估會考察獲利能力、交易風險及紀律，主要包括：", "The evaluation assesses profitability, risk management and discipline, including:")}</p>
                  <ul className="ml-5 list-disc">
                    <li>{text("盈利目标：达到对应账户规模的指定目标。", "獲利目標：達到相應帳戶規模所訂的目標。", "Profit target: meet the target set for the selected account size.")}</li>
                    <li>{text("每日亏损限制：不得触及规定的每日亏损上限。", "每日虧損限制：不得觸及規定的每日虧損上限。", "Daily loss limit: do not exceed the specified daily loss threshold.")}</li>
                    <li>{text("最大回撤：遵守账户规定的最大亏损及账户余额限制。", "最大回撤：遵守帳戶規定的最大虧損及餘額限制。", "Maximum drawdown: stay within the account's loss and balance limits.")}</li>
                    <li>{text("交易一致性：评估阶段需满足 30% 一致性规则。", "交易一致性：評估階段須符合 30% 一致性規則。", "Consistency: meet the 30% consistency rule during evaluation.")}</li>
                    <li>{text("合约数量：遵守对应账户的最大合约数量限制。", "合約數量：遵守相應帳戶的最大合約數量限制。", "Contract limits: observe the maximum contract limit for the account.")}</li>
                    <li>{text("交易时间：遵守指定交易时段及平仓要求。", "交易時間：遵守指定交易時段及平倉要求。", "Trading hours: follow the specified trading session and position-closing requirements.")}</li>
                  </ul>
                  <p>{text("评估不设固定最低交易天数，但仍须满足盈利目标及一致性要求；规则以官方最新说明为准。", "評估沒有固定最低交易日數，但仍須達成獲利目標及一致性要求；詳情以官方最新規則為準。", "There is no fixed minimum number of trading days, but profit targets and consistency requirements still apply. Refer to the latest official rules.")}</p>
                </section>

                <section>
                  <h3 className="mb-3 text-xl font-semibold text-foreground">{text("适合哪些交易者？", "適合哪些交易者？", "Who may find Earn2Trade suitable?")}</h3>
                  <ul className="ml-5 list-disc">
                    <li>{text("希望参与 ES、NQ、GC、CL 等期货品种交易的个人交易者。", "希望參與 ES、NQ、GC、CL 等期貨交易的個人交易者。", "Individual traders interested in futures such as ES, NQ, GC and CL.")}</li>
                    <li>{text("已有一定交易经验，希望验证自身交易系统的交易者。", "具備一定交易經驗，並希望驗證自身交易系統的交易者。", "Traders with experience who want to evaluate their trading system.")}</li>
                    <li>{text("重视最大回撤、风险控制和交易纪律的交易者。", "重視最大回撤、風險管理及交易紀律的交易者。", "Traders who prioritize drawdown limits, risk control and discipline.")}</li>
                    <li>{text("希望通过模拟评估进入后续资金交易阶段的交易者。", "希望透過模擬評估進入後續資金交易階段的交易者。", "Traders seeking a simulated evaluation pathway to a funded stage.")}</li>
                    <li>{text("希望在专业交易平台上建立规范化交易流程的交易者。", "希望透過專業交易平台建立規範化交易流程的交易者。", "Traders who want to build a structured workflow on professional platforms.")}</li>
                  </ul>
                </section>

                <section>
                  <h3 className="mb-3 text-xl font-semibold text-foreground">{text("官方信息", "官方資訊", "Company information")}</h3>
                  <ul className="space-y-1">
                    <li>{text("公司名称", "公司名稱", "Company")}: Earn2Trade LLC</li>
                    <li>{text("注册办公地址", "註冊辦公地址", "Registered office")}: 30 N Gould St STE 4000, Sheridan, WY 82801, USA</li>
                    <li>{text("成立年份", "成立年份", "Founded")}: 2016</li>
                  </ul>
                </section>

                <aside className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
                  <strong className="text-foreground">{text("风险提示：", "風險提示：", "Risk warning: ")}</strong>{text("期货交易具有较高风险，评估项目不保证通过或获得实盘资金账户。模拟交易成绩不代表未来真实交易表现。参与者应充分了解评估规则、订阅费用、账户协议及资金提取条件，并根据自身风险承受能力作出决定。", "期貨交易風險較高，評估計畫不保證通過或取得實盤資金帳戶。模擬交易成績不代表未來真實交易表現。參與者應充分了解評估規則、訂閱費用、帳戶協議及提領條件，並依自身風險承受能力作出決定。", "Futures trading involves substantial risk. Passing an evaluation or receiving a live funded account is not guaranteed. Simulated results do not represent future live performance. Review evaluation rules, subscription fees, account agreements and withdrawal conditions, and consider your own risk tolerance.")}
                </aside>
                <p className="text-xs">{text("账户规模、支持平台和评估规则可能变动，具体以 Earn2Trade 官方最新信息及个人账户协议为准。", "帳戶規模、支援平台及評估規則可能變更，請以 Earn2Trade 官方最新資訊及個人帳戶協議為準。", "Account sizes, supported platforms and evaluation rules may change. Refer to Earn2Trade's latest official information and your account agreement.")}</p>
              </article>
            </>
          )}
        </section>
      </div>
      <aside aria-label={text("咨询与开户", "諮詢與開戶", "Account inquiries")} className="fixed bottom-4 left-4 z-40 flex max-w-[calc(100vw-6rem)] flex-col gap-1 rounded-2xl border border-border bg-background/95 p-2 text-foreground shadow-xl backdrop-blur sm:left-auto sm:right-24">
        <AccountOpeningButton
          className="rounded-xl bg-primary px-4 py-3 text-center text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          {text("咨询开户", "諮詢開戶", "Ask about opening an account")}
        </AccountOpeningButton>
        <a
          href="https://www.earn2trade.com/?a_pid=Anstark"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-border px-4 py-2 text-center text-xs transition-colors hover:bg-muted"
        >
          {text("前往 Earn2Trade", "前往 Earn2Trade", "Visit Earn2Trade")}
        </a>
        <p className="max-w-40 text-center text-xs text-muted-foreground">{text("输入我们的优惠码即可享受优惠", "輸入我們的優惠碼即可享有優惠", "Enter our promo code to receive a discount")}</p>
      </aside>
    </main>
  );
}
