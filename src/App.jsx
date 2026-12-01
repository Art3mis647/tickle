import React, { useState, useEffect, useMemo, useCallback, useRef, useContext } from "react";

/* =====================================================================
   TICKLE — guess how news moves stocks.
   Single-file React artifact. No external dependencies.
   For learning only, not financial advice.
   ===================================================================== */

const SHORT = {"AAPL": "Apple", "MSFT": "Microsoft", "NVDA": "Nvidia", "TSLA": "Tesla", "AMZN": "Amazon", "GOOGL": "Alphabet", "META": "Meta", "NFLX": "Netflix", "DIS": "Disney", "JPM": "JPMorgan", "PFE": "Pfizer", "LLY": "Eli Lilly", "XOM": "Exxon Mobil", "BA": "Boeing", "WMT": "Walmart", "AMD": "AMD", "KO": "Coca-Cola", "GS": "Goldman Sachs", "UNH": "UnitedHealth", "SBUX": "Starbucks"};
const EVENTS = [
  {"id": "AAPL-2018-11-02", "ticker": "AAPL", "company": "Apple Inc.", "sector": "Technology", "type": "earnings", "date": "2018-11-02", "headline": "{Co} beats on sales and EPS but gives a cautious outlook, ends unit reporting", "summary": "{Co} reported fiscal fourth-quarter revenue of $62.9B and EPS of $2.91, both above Wall Street forecasts, though iPhone units of 46.9M came in light. It guided holiday-quarter revenue of $89-93B, a midpoint below the consensus, and said it will stop disclosing unit sales of iPhone, iPad and Mac.", "exp": "EPS $2.78 · revenue $61.57B", "prior1m": -2.22, "actual": -6.63, "sp500": -0.63, "explanation": "Apple beat on revenue and EPS, but iPhone units missed, its holiday-quarter guide midpoint sat below consensus, and ending unit-sales reporting reinforced worries about iPhone demand. The stock fell 6.63% while the S&P 500 slipped only 0.63%.", "vol": 1.55, "n1": -2.84, "n5": -1.45, "sec": -1.95, "src": ["CNBC"]},
  {"id": "AAPL-2019-05-01", "ticker": "AAPL", "company": "Apple Inc.", "sector": "Technology", "type": "earnings", "date": "2019-05-01", "headline": "{Co} tops profit and sales forecasts, guides above estimates, adds $75B buyback", "summary": "{Co} reported EPS of $2.46 on $58.0 billion in revenue, above forecasts of $2.36 and $57.4 billion even though sales shrank year over year. Next-quarter revenue guidance of $52.5-54.5 billion topped the roughly $51.9 billion analysts expected, and {co} announced a $75 billion share repurchase and a 5% dividend increase.", "exp": "EPS $2.36 · revenue $57.37B · next-qtr revenue guide $51.94B", "prior1m": 5.64, "actual": 4.91, "sp500": -0.75, "explanation": "The EPS and sales beat, an above-consensus guide and a bigger buyback outweighed falling sales and a tiny iPhone shortfall ($31.05B vs $31.10B). Apple rose 4.91% while the S&P 500 slipped 0.75%, so the stock clearly outran the market.", "vol": 1.38, "n1": -0.65, "n5": -3.62, "sec": -0.25, "src": ["CNBC"]},
  {"id": "AAPL-2020-07-31", "ticker": "AAPL", "company": "Apple Inc.", "sector": "Technology", "type": "earnings", "date": "2020-07-31", "headline": "{Co} beats quarterly forecasts and announces a four-for-one stock split", "summary": "{Co} reported fiscal third-quarter revenue of $59.7B and EPS of $2.58, versus forecasts of roughly $52.3B and $2.04. iPhone revenue returned to growth, Mac and iPad sales climbed on the work-from-home trend, and the board approved a four-for-one split of its shares.", "exp": "EPS $2.04 · revenue $52.25B · iPhone revenue $22.37B", "prior1m": 5.47, "actual": 10.47, "sp500": 0.77, "explanation": "Apple's revenue and EPS beat consensus by about 14% and 26%, with iPhone back to growth and work-from-home demand lifting Mac and iPad; a four-for-one split was announced alongside. The stock gained 10.47% to a record close versus +0.77% for the S&P 500.", "vol": 1.65, "n1": 2.52, "n5": 4.57, "sec": 2.5, "src": ["CNBC"]},
  {"id": "AAPL-2021-09-10", "ticker": "AAPL", "company": "Apple Inc.", "sector": "Technology", "type": "other", "date": "2021-09-10", "headline": "Epic ruling: {co} wins most counts but must let developers link to outside payments", "summary": "A federal judge ruled in Epic Games' lawsuit over the App Store. She found {co} is not an illegal monopolist and left its 30% commission and its ban on rival app stores in place. However, she ordered {co} to let developers link users to outside payment options.", "prior1m": 5.46, "actual": -3.31, "sp500": -0.77, "explanation": "Apple won nine of ten counts, but the anti-steering ruling struck down a core part of its App Store rules, putting its high-margin commission stream at risk. Apple fell 3.31% versus a 0.77% S&P 500 decline and was the biggest single drag on the S&P and Nasdaq.", "vol": 1.17, "n1": 0.39, "n5": -1.95, "sec": -0.99},
  {"id": "AAPL-2022-11-10", "ticker": "AAPL", "company": "Apple Inc.", "sector": "Technology", "type": "macro", "date": "2022-11-10", "headline": "US inflation reading comes in cooler than economists expected", "summary": "The latest US consumer price report showed inflation at 7.7% from a year earlier, below the 7.9% economists forecast, with the monthly gain also softer than expected. Investors had braced for another hot reading as the Fed kept raising rates. {Co} is a mega-cap tech stock whose valuation is sensitive to rate expectations.", "exp": "CPI 7.9% y/y · core 6.5% y/y", "prior1m": -3.73, "actual": 8.9, "sp500": 5.54, "explanation": "Cooler-than-expected CPI (7.7% versus 7.9%) eased bets on further Fed tightening and drove the S&P 500's best day since April 2020 (+5.54%). Apple, a long-duration mega-cap growth stock, rose 8.90%, outpacing the index as the Nasdaq surged about 7.35%.", "vol": 2.33, "n1": 1.93, "n5": 2.62, "sec": 8.22, "src": ["CNBC", "Federal Reserve"]},
  {"id": "AAPL-2023-06-05", "ticker": "AAPL", "company": "Apple Inc.", "sector": "Technology", "type": "product", "date": "2023-06-05", "headline": "{Co} debuts a $3,499 mixed-reality headset with a new spatial operating system", "summary": "At its annual developer conference, {co} revealed a mixed-reality headset priced at $3,499 that will not ship for months, along with a new operating system built for it. It is {co}'s first new product category in years.", "prior1m": 7.36, "actual": -0.76, "sp500": -0.2, "explanation": "Shares touched an all-time intraday high during the keynote but faded to close down 0.76%, a sell-the-news reaction: the $3,499 price and early-next-year ship date implied little near-term revenue. The S&P 500 dipped 0.2%.", "vol": 1.23, "n1": -0.21, "n5": 2.34, "sec": -0.58, "src": ["CNBC"]},
  {"id": "AAPL-2024-03-21", "ticker": "AAPL", "company": "Apple Inc.", "sector": "Technology", "type": "other", "date": "2024-03-21", "headline": "The US government and states sue {co}, alleging an illegal smartphone monopoly", "summary": "The Justice Department and 16 attorneys general sued {co}, alleging it illegally monopolized smartphone markets by blocking rival messaging apps, digital wallets and smartwatches. A Justice official said structural relief, which could include a breakup, was on the table if the government wins, and {co} said it would fight the case.", "prior1m": -1.59, "actual": -4.09, "sp500": 0.32, "explanation": "Investors worried about years of litigation and possible forced changes to the iPhone and App Store ecosystem, so Apple fell 4.09% even as the S&P 500 rose 0.32%. The move was Apple-specific rather than market-driven.", "vol": 1.17, "n1": 0.53, "n5": 0.06, "sec": 0.07, "src": ["CNBC"]},
  {"id": "AAPL-2024-09-09", "ticker": "AAPL", "company": "Apple Inc.", "sector": "Technology", "type": "product", "date": "2024-09-09", "headline": "{Co} unveils new iPhones built around AI features", "summary": "At its annual iPhone launch event, {co} introduced two new iPhone models with a faster chip and a Camera Control button, starting at $799, the same as the prior generation. The pitch centers on AI, but the first of those features will arrive in a later software update, not at launch.", "prior1m": 6.56, "actual": 0.04, "sp500": 1.16, "explanation": "The iPhone 16 and its AI plans were widely expected and the AI features were not shipping at launch, so analysts saw no huge surprises. Apple dipped about 1% to 1.5% during the event but closed flat (+0.04%) while the S&P 500 rebounded 1.16%, lagging the market.", "vol": 1.74, "n1": -0.36, "n5": -2.08, "sec": 1.64},
  {"id": "AAPL-2025-10-31", "ticker": "AAPL", "company": "Apple Inc.", "sector": "Technology", "type": "earnings", "date": "2025-10-31", "headline": "{Co} beats on EPS and revenue and guides above forecasts, but iPhone and China lag", "summary": "{Co} reported EPS of $1.85 on $102.5 billion in revenue, above estimates of $1.77 and $102.24 billion. iPhone revenue fell short of expectations and Greater China sales declined 4%, but management guided next-quarter revenue growth of 10-12%, above analyst estimates, including about $1.4 billion in tariff costs.", "exp": "EPS $1.77 · revenue $102.24B", "prior1m": 6.59, "actual": -0.38, "sp500": 0.26, "explanation": "The beat and strong forecast lifted shares in extended trading, but the stock was little changed on Friday as the iPhone shortfall, China decline and tariff costs offset them, leaving a 0.38% dip versus S&P 500 +0.26%. After a 6.6% run-up, much was priced in.", "vol": 1.65, "n1": -0.49, "n5": -0.7, "sec": 0.1, "src": ["CNBC"]},
  {"id": "AAPL-2026-07-31", "ticker": "AAPL", "company": "Apple Inc.", "sector": "Technology", "type": "earnings", "date": "2026-07-31", "headline": "{Co} beats on iPhone and revenue, but next-quarter growth outlook trails forecasts", "summary": "{Co} reported fiscal third-quarter revenue of $109.4B, up 16%, and adjusted EPS of $1.91, both slightly above estimates, with iPhone sales up about 22%. Services missed forecasts, and {co} guided next-quarter growth of 9% to 11% versus the roughly 12% analysts expected, citing chip supply limits, currency headwinds and pricier memory.", "exp": "EPS $1.89 · revenue $108.65B · next-qtr revenue growth ~12%", "prior1m": 15.23, "actual": -7.35, "sp500": 0.7, "explanation": "Apple edged past estimates, but its 9-11% growth outlook trailed the roughly 12% consensus, Services missed, and it flagged chip supply limits and rising memory costs. After a 15% run in the prior month, expectations were high; the stock fell 7.35% while the S&P 500 rose 0.70%.", "vol": 1.79, "n1": -1.78, "n5": 1.43, "sec": -0.22, "src": ["CNBC"]},
  {"id": "AMD-2018-01-03", "ticker": "AMD", "company": "Advanced Micro Devices, Inc.", "sector": "Technology", "type": "other", "date": "2018-01-03", "headline": "Processor design flaws disclosed; {co} says its chips face little risk", "summary": "Researchers disclosed Meltdown and Spectre, flaws that can let malicious code read protected memory on modern processors. Meltdown was found to affect Intel chips, while {co} said its processors are not susceptible to it and that one Spectre variant carries near-zero risk.", "prior1m": 2.33, "actual": 5.19, "sp500": 0.64, "explanation": "AMD rose 5.19% as a relative winner: the worst flaw, Meltdown, hit Intel (which fell about 3.4%) and AMD said it was not susceptible, though Spectre variants did apply to it. The S&P 500 gained only 0.64%, so the move was stock-specific.", "vol": 3.14, "n1": 4.94, "n5": 3.55, "sec": 0.83},
  {"id": "AMD-2019-05-28", "ticker": "AMD", "company": "Advanced Micro Devices, Inc.", "sector": "Technology", "type": "product", "date": "2019-05-28", "headline": "{Co} unveils 7nm Zen 2 Ryzen chips, a 12-core desktop part and new Radeon cards", "summary": "In a major trade-show keynote, {co} announced 7nm products: the Zen 2 core with up to 15% more instructions per clock, third-generation Ryzen desktop chips topped by a 12-core model, and the Radeon RX 5700 graphics family. It also introduced the first PCIe 4.0 chipset for its AM4 socket.", "prior1m": -7.1, "actual": 9.87, "sp500": -0.84, "explanation": "AMD rose 9.87% as the Zen 2 and Navi reveal suggested it could challenge Intel and Nvidia at the high end, after a 7% slide over the prior month. The S&P 500 fell 0.84%; Wall Street had been closed Monday for Memorial Day, so this was the first session after the keynote.", "vol": 3.19, "n1": -3.3, "n5": 1.79, "sec": -0.29},
  {"id": "AMD-2019-10-30", "ticker": "AMD", "company": "Advanced Micro Devices, Inc.", "sector": "Technology", "type": "earnings", "date": "2019-10-30", "headline": "{Co} beats EPS estimates and guides next-quarter sales to about $2.1B", "summary": "{Co} reported quarterly revenue of $1.80B, up 9% from a year earlier, and adjusted EPS of $0.18, ahead of the profit forecast. Gross margin was 43%, helped by higher sales of Ryzen and EPYC processors, and {co} guided next-quarter revenue to roughly $2.1B.", "exp": "EPS $0.14", "prior1m": 15.01, "actual": 0.3, "sp500": 0.33, "explanation": "AMD beat EPS estimates ($0.18 vs about $0.14) and guided to about $2.1B of revenue, yet the stock ended up just 0.30%, in line with the S&P 500's 0.33%, as much of the good news looked priced in after a 15% rise over the prior month.", "vol": 3.15, "n1": 2.41, "n5": 8.45, "sec": 0.61, "src": ["SEC filing"]},
  {"id": "AMD-2020-01-29", "ticker": "AMD", "company": "Advanced Micro Devices, Inc.", "sector": "Technology", "type": "earnings", "date": "2020-01-29", "headline": "{Co} narrowly beats but guides next-quarter sales below analyst forecasts", "summary": "{Co} reported quarterly revenue of $2.13B and adjusted EPS of $0.32, a touch above Wall Street's targets. But it guided next-quarter revenue to about $1.8B, below the roughly $1.86B analysts expected, and its enterprise, embedded and semi-custom segment came in well under forecasts.", "exp": "EPS $0.31 · revenue $2.11B · next-qtr revenue guide $1.86B", "prior1m": 9.42, "actual": -5.98, "sp500": -0.09, "explanation": "AMD's EPS ($0.32 vs $0.31) and revenue ($2.13B vs $2.11B) were only marginally above consensus, but the $1.8B guide fell short of $1.86B and the enterprise, embedded and semi-custom segment ($465M vs $604M) missed. The stock fell 5.98% while the S&P 500 was flat at -0.09%.", "vol": 2.16, "n1": 2.67, "n5": 4.9, "sec": 0.26, "src": ["CNBC"]},
  {"id": "AMD-2021-10-27", "ticker": "AMD", "company": "Advanced Micro Devices, Inc.", "sector": "Technology", "type": "earnings", "date": "2021-10-27", "headline": "{Co} beats estimates and guides next-quarter sales above forecasts", "summary": "{Co} reported quarterly revenue of $4.31B, up 54% from a year earlier, and adjusted EPS of $0.73, both above analyst targets, with gross margin rising to 48%. It guided next-quarter revenue to about $4.5B versus the roughly $4.25B analysts expected.", "exp": "EPS $0.67 · revenue $4.12B · next-qtr revenue guide $4.25B", "prior1m": 16.19, "actual": -0.53, "sp500": -0.51, "explanation": "AMD beat on EPS and revenue and its $4.5B guide topped the ~$4.25B consensus, yet it closed 0.53% lower, in line with the S&P 500's 0.51% drop, as the strength looked largely priced in after a 16% gain over the prior month.", "vol": 2.32, "n1": -0.92, "n5": 6.75, "sec": -0.09, "src": ["CNBC"]},
  {"id": "AMD-2021-11-08", "ticker": "AMD", "company": "Advanced Micro Devices, Inc.", "sector": "Technology", "type": "product", "date": "2021-11-08", "headline": "{Co} launches MI200 AI accelerators; a social-media giant adopts its server chips", "summary": "At a virtual data-center event, {co} launched its MI200 accelerators for supercomputing and AI, previewed EPYC server chips with stacked cache memory, and gave a first look at its next 5nm server core. It also said Meta had adopted its EPYC server processors.", "prior1m": 33.92, "actual": 10.14, "sp500": 0.09, "explanation": "AMD jumped 10.14% as the event showed data-center momentum: the MI200 launch, a Milan-X preview, a 5nm Zen 4 roadmap and Meta's adoption of EPYC. With the S&P 500 up just 0.09%, the move was stock-specific, extending a 34% gain over the prior month.", "vol": 2.08, "n1": -0.83, "n5": -2.44, "sec": 0.54},
  {"id": "AMD-2022-02-02", "ticker": "AMD", "company": "Advanced Micro Devices, Inc.", "sector": "Technology", "type": "earnings", "date": "2022-02-02", "headline": "{Co} beats estimates and guides full-year sales far above forecasts", "summary": "{Co} reported quarterly revenue of $4.83B and adjusted EPS of $0.92, both ahead of analyst forecasts. It guided full-year revenue to about $21.5B, roughly 31% growth and well above the ~$19.3B analysts expected, and said it had secured the manufacturing capacity to support that growth.", "exp": "EPS $0.76 · revenue $4.53B · full-year revenue guide $19.26B", "prior1m": -18.85, "actual": 5.12, "sp500": 0.94, "explanation": "AMD beat (EPS $0.92 vs $0.76; revenue $4.83B vs $4.53B) and its ~$21.5B full-year guide topped the $19.26B consensus. The stock rose 5.12% versus the S&P 500's 0.94%, rebounding from an 18.9% slide over the prior month.", "vol": 3.86, "n1": -2.18, "n5": 8.22, "sec": 0.81, "src": ["CNBC"]},
  {"id": "AMD-2024-10-30", "ticker": "AMD", "company": "Advanced Micro Devices, Inc.", "sector": "Technology", "type": "earnings", "date": "2024-10-30", "headline": "{Co}'s data-center sales double, but its next-quarter outlook only matches forecasts", "summary": "{Co} reported quarterly revenue of $6.82B and adjusted EPS of $0.92, in line on profit and slightly ahead on sales. Data-center revenue more than doubled to $3.5B on AI GPU demand and {co} lifted its yearly AI-chip sales target to $5B, but its next-quarter revenue guide of about $7.5B only matched consensus.", "exp": "EPS $0.92 · revenue $6.71B · next-qtr revenue guide $7.54B", "prior1m": 1.16, "actual": -10.62, "sp500": -0.33, "explanation": "AMD fell 10.62% despite the data-center doubling: EPS was only in line, the ~$7.5B guide merely matched the $7.54B consensus, and gaming revenue dropped 68%, leaving no upside surprise. The S&P 500 slipped just 0.33%.", "vol": 2.91, "n1": -3.05, "n5": -2.36, "sec": -1.59, "src": ["CNBC"]},
  {"id": "AMD-2026-02-24", "ticker": "AMD", "company": "Advanced Micro Devices, Inc.", "sector": "Technology", "type": "other", "date": "2026-02-24", "headline": "{Co} signs a 6-gigawatt GPU supply deal with Meta that includes stock warrants", "summary": "{Co} and Meta agreed a multi-year deal for up to 6 gigawatts of {co}'s Instinct GPUs, starting with a custom MI450-based chip on a rack-scale design. Meta received a warrant for up to 160M {co} shares at a penny each, vesting as purchases and stock-price targets are met.", "prior1m": -24.29, "actual": 8.77, "sp500": 0.77, "explanation": "AMD rose 8.77% on a huge multi-generation AI GPU commitment from a top hyperscaler, rebounding from a 24% slide over the prior month; the warrant ties Meta's upside to purchases and stock-price milestones up to $600. The S&P 500 gained 0.77%.", "vol": 3.78, "n1": -1.39, "n5": -10.7, "sec": 1.3, "src": ["SEC filing"]},
  {"id": "AMD-2026-08-05", "ticker": "AMD", "company": "Advanced Micro Devices, Inc.", "sector": "Technology", "type": "earnings", "date": "2026-08-05", "headline": "{Co} beats estimates and guides next-quarter revenue above consensus", "summary": "{Co} reported quarterly revenue of $11.54B, up 50%, and adjusted EPS of $1.66, ahead of forecasts, with data-center sales of $6.7B more than doubling. It guided next-quarter revenue to about $13B versus roughly $12.5B expected, though some analysts had hoped for as much as $14B.", "exp": "EPS $1.62 · revenue $11.28B · next-qtr revenue guide $12.52B", "prior1m": 0.15, "actual": -7.04, "sp500": -0.17, "explanation": "AMD fell 7.04% (S&P 500 -0.17%) even though results and the ~$13B guide topped consensus: the stock had nearly tripled over the prior year and some analysts wanted guidance as high as $14B, so the beat was not enough.", "vol": 5.54, "n1": 1.5, "n5": 0.18, "sec": -0.53, "src": ["CNBC"]},
  {"id": "AMZN-2018-03-28", "ticker": "AMZN", "company": "Amazon.com, Inc.", "sector": "Consumer Discretionary", "type": "other", "date": "2018-03-28", "headline": "Report: Trump wants to go after {co} and has discussed changing how it is taxed", "summary": "A news outlet, citing five sources, reported that the president has focused on {co} and has discussed changing how it is taxed, after friends complained it was hurting their businesses. The White House said no specific policy aimed at {co} was being pushed, and {co} declined to comment.", "prior1m": -0.99, "actual": -4.38, "sp500": -0.29, "explanation": "Amazon fell 4.38% on heavy volume while the S&P 500 slipped just 0.29%, so the drop was company-specific. Even with the White House denying any planned action, the report revived tax and regulatory risk for a richly valued stock already caught in a tech selloff.", "vol": 1.82, "n1": 1.11, "n5": 1.42, "sec": -1.22, "src": ["CNBC"]},
  {"id": "AMZN-2019-02-01", "ticker": "AMZN", "company": "Amazon.com, Inc.", "sector": "Consumer Discretionary", "type": "earnings", "date": "2019-02-01", "headline": "{Co} beats profit and sales forecasts but guides next-quarter sales below estimates", "summary": "{Co} reported quarterly revenue of $72.4 billion and EPS of $6.04, both above analyst expectations, with cloud sales up about 45%. But {co} guided next-quarter sales to $56-60 billion, below the roughly $60.8 billion analysts expected, and warned of heavier investment spending ahead.", "exp": "EPS $5.68 · revenue $71.9B · next-qtr revenue guide $60.8B", "prior1m": 14.43, "actual": -5.38, "sp500": 0.09, "explanation": "Amazon fell 5.38% despite beating on EPS ($6.04 vs $5.68) and revenue. The first-quarter sales guide of $56-60 billion sat below the $60.8 billion consensus and higher spending was flagged, while the market was flat (S&P +0.09%), so the drop was company-specific.", "vol": 3.15, "n1": 0.44, "n5": -2.34, "sec": -1.46, "src": ["CNBC", "Motley Fool"]},
  {"id": "AMZN-2021-05-26", "ticker": "AMZN", "company": "Amazon.com, Inc.", "sector": "Consumer Discretionary", "type": "ma", "date": "2021-05-26", "headline": "{Co} agrees to buy James Bond studio MGM for $8.45 billion", "summary": "{Co} signed a deal to acquire the Hollywood studio MGM, whose catalog spans about 4,000 films and 17,000 TV shows, including the James Bond franchise. At $8.45 billion, it is {co}'s second-largest acquisition after Whole Foods and is aimed at strengthening its streaming business.", "prior1m": -2.45, "actual": 0.19, "sp500": 0.19, "explanation": "Amazon rose 0.19%, in line with the S&P 500's 0.19% gain, on light volume. The Wall Street Journal had reported the near-final deal two days earlier, and $8.45 billion is small for a company of Amazon's size, so investors treated it as a modest strategic add.", "vol": 1.55, "n1": -1.07, "n5": -2.39, "sec": 0.95, "src": ["CNBC"]},
  {"id": "AMZN-2021-07-30", "ticker": "AMZN", "company": "Amazon.com, Inc.", "sector": "Consumer Discretionary", "type": "earnings", "date": "2021-07-30", "headline": "{Co} misses sales forecast and guides next-quarter revenue far below estimates", "summary": "{Co} reported revenue of $113.1 billion, up 27% but short of the roughly $115.2 billion analysts expected, though EPS of $15.12 topped forecasts. {Co} guided next-quarter sales to $106-112 billion versus consensus near $119 billion, pointing to tough comparisons with a pandemic-boosted year-earlier quarter.", "exp": "EPS $12.30 · revenue $115.2B · next-qtr revenue guide ~$119B", "prior1m": 4.4, "actual": -7.56, "sp500": -0.54, "explanation": "Amazon fell 7.56% (S&P 500 -0.54%) because a rare revenue miss and a next-quarter sales guide of $106-112 billion, far under the roughly $119 billion consensus, suggested the pandemic e-commerce boom was cooling. The strong profit figure did not offset that.", "vol": 1.35, "n1": 0.12, "n5": 0.52, "sec": -2.06, "src": ["CNBC"]},
  {"id": "AMZN-2022-10-28", "ticker": "AMZN", "company": "Amazon.com, Inc.", "sector": "Consumer Discretionary", "type": "earnings", "date": "2022-10-28", "headline": "{Co} guides holiday-quarter sales far below estimates as cloud growth slows", "summary": "{Co} reported quarterly sales of $127.1 billion, a hair under forecasts, and operating income of $2.5 billion, about half the year-earlier figure. AWS grew 27%, its slowest pace since it began breaking out results, and {co} guided holiday-quarter revenue to $140-148 billion versus about $155 billion expected.", "exp": "revenue $127.46B · next-qtr revenue guide $155.15B", "prior1m": -3.02, "actual": -6.8, "sp500": 2.46, "explanation": "Amazon fell 6.8% even as the S&P 500 rose 2.46%. A holiday-quarter revenue outlook about $11 billion below consensus at the midpoint, a $0-4 billion operating profit guide, and the slowest AWS growth since reporting began fed fears about consumer and cloud demand.", "vol": 2.53, "n1": -0.94, "n5": -12.02, "sec": 0.09, "src": ["CNBC", "SEC filing"]},
  {"id": "AMZN-2023-09-26", "ticker": "AMZN", "company": "Amazon.com, Inc.", "sector": "Consumer Discretionary", "type": "other", "date": "2023-09-26", "headline": "FTC and 17 states sue {co}, alleging it illegally maintains a monopoly", "summary": "The Federal Trade Commission and 17 state attorneys general sued {co} for antitrust violations, alleging that anti-discounting tactics and tying subscription-program eligibility to its fulfillment services inflate prices and shut out rivals. They want the conduct halted, possibly with structural remedies; {co} disputes the claims.", "prior1m": -1.49, "actual": -4.03, "sp500": -1.47, "explanation": "Amazon fell 4.03% versus a 1.47% drop for the S&P 500, so it lagged a weak market by about 2.6 points. The FTC's monopoly suit raised fears of years of litigation and possible structural remedies, even though a case like this will take years to resolve.", "vol": 1.95, "n1": 0.0, "n5": -1.0, "sec": -1.82, "src": ["CNBC"]},
  {"id": "AMZN-2024-11-01", "ticker": "AMZN", "company": "Amazon.com, Inc.", "sector": "Consumer Discretionary", "type": "earnings", "date": "2024-11-01", "headline": "{Co} beats profit and sales forecasts as cloud growth accelerates to 19%", "summary": "{Co} reported earnings of $1.43 per share against about $1.14 expected, on revenue of $158.9 billion versus roughly $157 billion forecast. AWS sales grew 19%, faster than a year earlier but a touch under estimates, while the midpoint of fourth-quarter revenue guidance sat slightly below the analyst average.", "exp": "EPS $1.14 · revenue $157.2B · AWS revenue $27.5B · Q4 revenue guide $186.2B", "prior1m": 0.04, "actual": 6.19, "sp500": 0.41, "explanation": "Amazon rose 6.19% while the S&P 500 gained 0.41%. A large EPS beat, a 56% jump in operating income to $17.4 billion and AWS growth accelerating to 19% outweighed a holiday-quarter revenue guide that came in slightly below consensus at the midpoint.", "vol": 1.67, "n1": -1.09, "n5": 5.18, "sec": 1.63, "src": ["CNBC"]},
  {"id": "AMZN-2025-02-26", "ticker": "AMZN", "company": "Amazon.com, Inc.", "sector": "Consumer Discretionary", "type": "product", "date": "2025-02-26", "headline": "{Co} unveils generative-AI version of its voice assistant at $19.99 a month", "summary": "{Co} showed a rebuilt, chatbot-style voice assistant at a New York event, pricing it at $19.99 a month or free for members of its loyalty subscription program. Early access begins within weeks on its smart-display devices, after years of delays in modernising the assistant.", "prior1m": -9.39, "actual": 0.73, "sp500": 0.01, "explanation": "Amazon edged up 0.73% with the S&P 500 flat (+0.01%). A consumer-device upgrade is small next to AWS and retail earnings, and the free-for-Prime pricing meant little direct revenue, so the reveal barely moved the stock.", "vol": 1.67, "n1": -2.62, "n5": -2.79, "sec": -0.41, "src": ["CNBC"]},
  {"id": "AMZN-2025-04-09", "ticker": "AMZN", "company": "Amazon.com, Inc.", "sector": "Consumer Discretionary", "type": "macro", "date": "2025-04-09", "headline": "White House pauses most new tariffs for 90 days but raises China duties to 125%", "summary": "Hours after higher tariff rates on dozens of trading partners took effect, the White House paused most of them for 90 days, leaving a 10% baseline rate for countries not retaliating while lifting the duty on Chinese goods to 125%. {Co} sells many products manufactured in China and elsewhere in Asia.", "prior1m": -14.35, "actual": 11.98, "sp500": 9.52, "explanation": "Amazon gained 11.98% as the S&P 500 jumped 9.52%, its best day since 2008, once the pause removed the worst-case tariff scenario. Its exposure to goods made in China and Asia made it a high-beta beneficiary, beating the index by about 2.5 points despite the higher China rate.", "vol": 2.17, "n1": -5.17, "n5": -8.78, "sec": 10.89},
  {"id": "AMZN-2025-05-02", "ticker": "AMZN", "company": "Amazon.com, Inc.", "sector": "Consumer Discretionary", "type": "earnings", "date": "2025-05-02", "headline": "{Co} tops profit estimates but cloud growth and profit outlook trail forecasts", "summary": "{Co} reported EPS of $1.59 and revenue of $155.7 billion, both above forecasts, but cloud sales grew 17%, a touch below expectations. {Co} guided next-quarter operating income to $13-17.5 billion, short of what analysts had projected.", "exp": "EPS $1.36 · revenue $155.04B · AWS revenue $29.42B", "prior1m": -1.03, "actual": -0.12, "sp500": 1.47, "explanation": "Amazon ended roughly flat (-0.12%) after dipping more than 2% in extended trading the evening before. The EPS and revenue beats offset the soft AWS growth and light operating-income guide, and the stock lagged a strong market (S&P 500 +1.47%).", "vol": 2.9, "n1": -1.91, "n5": 1.62, "sec": 1.55, "src": ["CNBC"]},
  {"id": "BA-2018-04-25", "ticker": "BA", "company": "The Boeing Company", "sector": "Industrials", "type": "earnings", "date": "2018-04-25", "headline": "{Co} beats profit forecasts and raises its full-year earnings and cash outlook", "summary": "{Co} reported core earnings of $3.64 a share against roughly $2.58 expected, on revenue of $23.4 billion versus about $22.3 billion forecast. {Co} lifted its full-year EPS and operating cash flow guidance on higher deliveries and stronger defense volume, while leaving its revenue outlook unchanged.", "exp": "Core EPS $2.58 · revenue $22.26B", "prior1m": 2.51, "actual": 4.19, "sp500": 0.18, "explanation": "Boeing beat Wall Street's EPS and revenue forecasts by wide margins and raised its full-year EPS and cash flow guidance, lifting the stock 4.19% versus +0.18% for the S&P 500.", "vol": 2.24, "n1": -0.02, "n5": -5.45, "sec": 0.29, "src": ["CNBC"]},
  {"id": "BA-2018-07-05", "ticker": "BA", "company": "The Boeing Company", "sector": "Industrials", "type": "ma", "date": "2018-07-05", "headline": "{Co} agrees to take 80% of Embraer's commercial jet business in a $4.75B venture", "summary": "{Co} and Embraer signed a non-binding memorandum to merge Embraer's commercial aircraft and services units into a venture valued at $4.75 billion, with {co} holding 80%. {Co} expects it to lift earnings per share and save about $150 million a year by year three, pending shareholder and regulatory approvals, including Brazil's.", "prior1m": -6.67, "actual": 0.08, "sp500": 0.86, "explanation": "Boeing was flat (+0.08%) while the S&P 500 gained 0.86%: talks had been reported since late 2017, the $3.8B price for its stake was small for Boeing, and the deal was only a non-binding preliminary pact. Embraer fell almost 10% on valuation disappointment.", "vol": 1.74, "n1": 0.44, "n5": 3.86, "sec": 0.49},
  {"id": "BA-2019-03-11", "ticker": "BA", "company": "The Boeing Company", "sector": "Industrials", "type": "other", "date": "2019-03-11", "headline": "{Co}'s 737 MAX 8 suffers a second deadly crash in under half a year; 157 killed", "summary": "An Ethiopian Airlines 737 MAX 8 went down shortly after taking off from Addis Ababa, killing all 157 aboard. The same model had crashed with Lion Air in Indonesia less than half a year earlier, and China told its airlines to stop flying it. U.S. regulators saw no reason to ground the jet, and {co} called safety its top priority.", "prior1m": 4.35, "actual": -5.33, "sp500": 1.47, "explanation": "Boeing fell 5.33% to $400.01 while the S&P 500 gained 1.47%. A second fatal crash of its popular jet raised fears of groundings, lost orders and liability; shares were down more than 13% intraday before recovering, and fell another 6.15% the next day as groundings spread.", "vol": 2.1, "n1": -6.15, "n5": -6.93, "sec": 0.85, "src": ["CNBC"]},
  {"id": "BA-2019-04-24", "ticker": "BA", "company": "The Boeing Company", "sector": "Industrials", "type": "earnings", "date": "2019-04-24", "headline": "{Co} pulls its yearly guidance as its grounded 737 MAX weighs on results", "summary": "{Co} posted core earnings of $3.16 a share on $22.9 billion of revenue, roughly in line with analyst forecasts. With its best-selling narrow-body still grounded after two fatal crashes, {co} suspended its existing financial guidance amid uncertainty over when deliveries could resume.", "exp": "Core EPS $3.19 · revenue $22.9B", "prior1m": 3.27, "actual": 0.39, "sp500": -0.22, "explanation": "Results were roughly in line and guidance was suspended, but the grounding was already well known. Boeing faded an early premarket gain of about $6 a share to close up just 0.39% while the S&P 500 slipped 0.22%.", "vol": 1.95, "n1": 1.95, "n5": 0.36, "sec": -0.29},
  {"id": "BA-2020-11-09", "ticker": "BA", "company": "The Boeing Company", "sector": "Industrials", "type": "macro", "date": "2020-11-09", "headline": "Vaccine data show over 90% efficacy, with implications for {co}'s travel-hit customers", "summary": "Pfizer and BioNTech said an interim analysis of their large COVID-19 vaccine trial found the shot more than 90% effective in people without prior infection. Airlines had slashed flying during the pandemic and {co} had recently cut its long-term demand outlook, so a faster return to normal travel would help demand for its jets.", "prior1m": -1.13, "actual": 13.71, "sp500": 1.17, "explanation": "Boeing rose 13.71% against a 1.17% gain for the S&P 500 as money rotated into reopening plays while the Nasdaq fell. With airlines hit hard by the pandemic, Boeing was a leading beneficiary of hopes for a travel recovery; volume was 3.4x average and it added 5.2% the next day.", "vol": 2.78, "n1": 5.2, "n5": 12.85, "sec": 3.41, "src": ["CNBC", "Motley Fool"]},
  {"id": "BA-2022-04-27", "ticker": "BA", "company": "The Boeing Company", "sector": "Industrials", "type": "earnings", "date": "2022-04-27", "headline": "{Co} posts a far bigger loss than forecast and delays a flagship widebody", "summary": "{Co} reported a core loss of $2.75 a share versus an expected loss of about 27 cents, on revenue of roughly $14 billion against $16 billion forecast. {Co} pushed back first deliveries of its 777-9, flagged about $1.5 billion of added costs, and burned $3.2 billion of operating cash.", "exp": "Core EPS -$0.27 · revenue $16.02B", "prior1m": -11.6, "actual": -7.53, "sp500": 0.21, "explanation": "Boeing's loss was far wider than forecast, revenue missed badly and the 777X delay added about $1.5 billion of extra costs, so the stock fell 7.53% to a 16-month low on heavy volume while the S&P 500 rose 0.21%.", "vol": 2.65, "n1": -0.16, "n5": 1.63, "sec": 0.37, "src": ["CNBC"]},
  {"id": "BA-2023-07-26", "ticker": "BA", "company": "The Boeing Company", "sector": "Industrials", "type": "earnings", "date": "2023-07-26", "headline": "{Co} posts a smaller-than-expected loss as cash flow tops analyst forecasts", "summary": "{Co} reported an adjusted loss of 82 cents a share, narrower than the 88-cent loss analysts expected, on revenue of $19.75 billion versus $18.45 billion forecast. Free cash flow of $2.6 billion beat estimates, helped by customer deposits on large orders, and the full-year cash-flow target of $3 billion to $5 billion was reaffirmed.", "exp": "EPS -$0.88 · revenue $18.45B", "prior1m": 4.24, "actual": 8.72, "sp500": -0.02, "explanation": "Boeing rose 8.72% to $232.80, its highest close since November 2021, while the S&P 500 was flat. The $2.6B cash flow (analysts had braced for a small burn), 136 deliveries and reaffirmed guidance eased cash-burn worries; volume was 5.3x average.", "vol": 1.42, "n1": 0.41, "n5": -0.61, "sec": 0.7, "src": ["CNBC"]},
  {"id": "BA-2024-01-08", "ticker": "BA", "company": "The Boeing Company", "sector": "Industrials", "type": "other", "date": "2024-01-08", "headline": "Door panel blows out of {co}'s 737 MAX 9 mid-flight; FAA grounds 171 jets", "summary": "A door plug blew off a nearly new Alaska Airlines 737 MAX 9 at about 16,000 feet, forcing a return to Portland. The FAA ordered 171 of the jets grounded for inspections the next day, and analysts said the lapse raised fresh questions about {co}'s quality control, though one bank saw no material hit to its financial forecast.", "prior1m": 6.34, "actual": -8.03, "sp500": 1.41, "explanation": "Boeing fell 8.03% while the S&P 500 rose 1.41%. The mid-air blowout and 737 MAX 9 grounding revived quality-control worries around the 737 program; Boeing opened sharply lower and fuselage supplier Spirit AeroSystems fell about 11%.", "vol": 1.61, "n1": -1.41, "n5": -12.44, "sec": 0.66, "src": ["CNBC"]},
  {"id": "BA-2025-05-14", "ticker": "BA", "company": "The Boeing Company", "sector": "Industrials", "type": "other", "date": "2025-05-14", "headline": "{Co} lands its largest-ever widebody order from a Gulf airline", "summary": "A Middle Eastern carrier signed for up to 210 {co} widebody jets: 130 787s and 30 777-9s firm, plus 50 options, the biggest widebody order in {co}'s history. The White House put the value near $96 billion, and the deal was unveiled during a US presidential visit to the region.", "prior1m": 29.7, "actual": 0.64, "sp500": 0.1, "explanation": "The order was huge, but Boeing had already gained about 1.9% and 2.5% on the prior two sessions and roughly 30% over the month, so much of the good news was in the price. It added 0.64%, versus 0.10% for the S&P 500.", "vol": 3.55, "n1": 0.74, "n5": -0.74, "sec": -0.48},
  {"id": "BA-2026-10-27", "ticker": "BA", "company": "The Boeing Company", "sector": "Industrials", "type": "earnings", "date": "2026-10-27", "headline": "{Co} posts a wider-than-expected loss as its 737 production ramp runs behind", "summary": "{Co} reported an adjusted loss of 34 cents a share, wider than the 21 cents analysts expected, though revenue of $24.2 billion topped forecasts and free cash flow was positive. Wing-supply delays are slowing the push to stabilize 737 output at 47 jets a month, with 52 still distant, and the commercial unit's margin was negative 6.5%.", "exp": "EPS -$0.21 · revenue $23.84B", "prior1m": -4.93, "actual": -10.69, "sp500": 0.6, "explanation": "Boeing fell 10.69% to $168.18 while the S&P 500 gained 0.60%. Investors punished the wider-than-expected loss and a 737 ramp held back by wing supply, with commercial margin at -6.5%; volume was 6.2x average and the stock slipped another 0.62% the next day.", "vol": 2.05, "n1": -0.62, "n5": 3.05, "sec": 0.57, "src": ["CNBC"]},
  {"id": "DIS-2018-08-08", "ticker": "DIS", "company": "The Walt Disney Company", "sector": "Communication Services", "type": "earnings", "date": "2018-08-08", "headline": "{Co} reports quarterly profit and revenue below analyst forecasts", "summary": "{Co} posted adjusted earnings of $1.87 a share on $15.23 billion of revenue, short of the roughly $1.95 and $15.34 billion analysts expected. Studio revenue rose about 20% and parks operating income grew 15%, but the overall results still came in under forecasts.", "exp": "EPS $1.95 · revenue $15.34B", "prior1m": 11.24, "actual": -2.21, "sp500": -0.03, "explanation": "Disney reported after the close on Aug 7 and missed on both adjusted EPS ($1.87 vs $1.95) and revenue ($15.23B vs $15.34B). After an 11% gain over the prior month, the double miss was enough to push shares down about 2.2% while the S&P 500 was flat.", "vol": 1.04, "n1": 0.16, "n5": -0.99, "sec": -0.08, "src": ["CNBC"]},
  {"id": "DIS-2019-04-12", "ticker": "DIS", "company": "The Walt Disney Company", "sector": "Communication Services", "type": "other", "date": "2019-04-12", "headline": "{Co} sets a $6.99 monthly price and launch plans for its streaming service", "summary": "At an investor presentation, {co} detailed its direct-to-consumer streaming service. It will cost $6.99 a month in the U.S. and launch later in the year with a large library plus original series and films built on its major franchises.", "prior1m": 1.61, "actual": 11.54, "sp500": 0.66, "explanation": "The Thursday investor day, held after Wall Street closed, revealed a low $6.99 price, a firm November launch and a deep franchise-based slate, which investors saw as a credible challenge to Netflix. Disney jumped 11.5% on 3.7x normal volume; the S&P 500 gained 0.66%.", "vol": 0.88, "n1": 1.52, "n5": 1.25, "sec": 0.86},
  {"id": "DIS-2019-04-29", "ticker": "DIS", "company": "The Walt Disney Company", "sector": "Communication Services", "type": "product", "date": "2019-04-29", "headline": "{Co}'s Avengers: Endgame sets the all-time global opening-weekend record", "summary": "{Co}'s Marvel finale Avengers: Endgame debuted to roughly $1.2 billion worldwide, including more than $350 million in the U.S. and Canada. Both totals were all-time opening records, well above the previous marks. The film capped a decade-plus run of interconnected superhero movies.", "prior1m": 27.04, "actual": -0.44, "sp500": 0.11, "explanation": "Disney stock had already climbed about 27% in the prior month and a huge Endgame opening was widely expected, so the record was largely priced in. Shares opened at an all-time high, then faded to close down 0.4% while the S&P 500 rose 0.1%.", "vol": 1.74, "n1": -1.67, "n5": -3.09, "sec": 0.91, "src": ["CNBC", "Motley Fool"]},
  {"id": "DIS-2020-12-11", "ticker": "DIS", "company": "The Walt Disney Company", "sector": "Communication Services", "type": "other", "date": "2020-12-11", "headline": "{Co} raises its streaming subscriber goal and unveils 100+ new titles", "summary": "At a marathon investor presentation, {co} lifted its streaming-service target to 230-260 million subscribers within about four years and said streaming losses would peak soon. It revealed 100+ new films and series across Marvel, Star Wars, Pixar and more, about 80% headed straight to streaming. The service was also set to get $1 more expensive.", "prior1m": 8.85, "actual": 13.59, "sp500": -0.13, "explanation": "Disney's new target of 230-260 million Disney+ subscribers, a huge content pipeline and a path to streaming profitability convinced investors its streaming pivot was working. The stock jumped 13.6% to a record close, its best day since March, while the S&P 500 slipped 0.1%.", "vol": 2.29, "n1": -3.65, "n5": -1.61, "sec": 0.6, "src": ["CNBC"]},
  {"id": "DIS-2021-11-11", "ticker": "DIS", "company": "The Walt Disney Company", "sector": "Communication Services", "type": "earnings", "date": "2021-11-11", "headline": "{Co} misses profit and revenue estimates as streaming adds 2.1 million subs", "summary": "{Co} reported adjusted earnings of 37 cents a share against roughly 50 cents expected, and $18.5 billion of revenue also came in below forecasts. Its flagship streaming service ended the quarter at 118.1 million subscribers, short of analyst estimates, and average revenue per subscriber declined 9% as lower-priced Hotstar users made up more of the base.", "exp": "EPS $0.51 · revenue $18.79B · streaming subs 125.4M", "prior1m": -1.3, "actual": -7.07, "sp500": 0.06, "explanation": "Disney missed on adjusted EPS (37 cents vs roughly 50 expected), revenue and Disney+ subscribers (118.1M, just 2.1M net adds), raising doubts about the streaming growth story. The stock fell 7.1% the day after the after-the-bell report while the S&P 500 was flat (+0.1%).", "vol": 1.39, "n1": -1.53, "n5": -4.03, "sec": -0.2, "src": ["CNBC"]},
  {"id": "DIS-2022-11-21", "ticker": "DIS", "company": "The Walt Disney Company", "sector": "Communication Services", "type": "other", "date": "2022-11-21", "headline": "{Co}'s board ousts its CEO and brings back his predecessor, effective immediately", "summary": "{Co}'s board abruptly replaced its chief executive, who had held the job for under three years, with his predecessor, effective immediately. The returning CEO signed a two-year deal to set the strategic direction and help find a successor. The change followed a quarterly report that missed expectations amid swelling streaming losses.", "prior1m": -6.78, "actual": 6.3, "sp500": -0.39, "explanation": "Investors welcomed Iger's return (he led Disney from 2005 to 2020) as a reset after Chapek's rocky tenure and a poorly received earnings report that had sent the stock to a 52-week low two weeks earlier. Shares gained 6.3% while the S&P 500 fell 0.4%.", "vol": 2.7, "n1": -1.4, "n5": -2.96, "sec": -0.83, "src": ["CNBC"]},
  {"id": "DIS-2023-11-09", "ticker": "DIS", "company": "The Walt Disney Company", "sector": "Communication Services", "type": "earnings", "date": "2023-11-09", "headline": "{Co} tops profit forecasts, narrows streaming loss and lifts savings goal", "summary": "{Co} posted adjusted earnings of $0.82 a share against roughly $0.70 expected, while revenue of $21.24 billion landed just under forecasts. Streaming losses shrank sharply from a year earlier and the cost-cutting target was raised to $7.5 billion, with an activist investor pressing for board seats.", "exp": "EPS $0.70 · revenue $21.33B", "prior1m": 1.88, "actual": 6.91, "sp500": -0.81, "explanation": "Disney reported after the close on Nov 8. The EPS beat, a streaming loss about $1B narrower than a year earlier and a savings target lifted to $7.5B outweighed a slight revenue miss, so shares rose 6.9% even as the S&P 500 fell 0.81% on bond-market worries.", "vol": 1.42, "n1": -2.29, "n5": 4.62, "sec": -0.03, "src": ["CNBC"]},
  {"id": "DIS-2024-11-14", "ticker": "DIS", "company": "The Walt Disney Company", "sector": "Communication Services", "type": "earnings", "date": "2024-11-14", "headline": "{Co} tops earnings estimates, books streaming profit and sets multi-year targets", "summary": "{Co} posted adjusted earnings of $1.14 per share versus about $1.10 expected on $22.6 billion of revenue, and its combined streaming businesses earned $321 million in operating profit. Management guided to high-single-digit adjusted EPS growth for the coming fiscal year, then double-digit growth in each of the two years after.", "exp": "EPS $1.10 · revenue $22.45B", "prior1m": 9.13, "actual": 6.23, "sp500": -0.6, "explanation": "Disney beat EPS and revenue estimates, swung to a $321M streaming operating profit (Disney+, Hulu, ESPN+) from a loss a year earlier, and gave multi-year EPS growth targets, which reassured investors. The stock jumped 6.2% on a day the S&P 500 fell 0.6%.", "vol": 1.07, "n1": 5.46, "n5": 5.13, "sec": -0.11, "src": ["CNBC"]},
  {"id": "DIS-2025-01-06", "ticker": "DIS", "company": "The Walt Disney Company", "sector": "Communication Services", "type": "ma", "date": "2025-01-06", "headline": "{Co} to merge Hulu + Live TV into Fubo and settle sports-streaming lawsuit", "summary": "{Co} agreed to combine its Hulu + Live TV service with Fubo, taking roughly 70% of the merged company. The deal also settles Fubo's antitrust suit that had blocked Venu, the sports streaming venture {co} planned with Fox and Warner Bros. Discovery, with the three media companies together paying Fubo $220 million in cash.", "prior1m": -4.54, "actual": -0.1, "sp500": 0.55, "explanation": "Though the deal makes Disney majority owner of a larger live-TV streamer (over 6 million combined subscribers) and ends the Venu litigation, it is modest relative to Disney's size, so the stock was flat (-0.1%) while the S&P 500 rose 0.55%.", "vol": 1.45, "n1": 0.31, "n5": -2.64, "sec": 1.08, "src": ["CNBC"]},
  {"id": "DIS-2026-05-06", "ticker": "DIS", "company": "The Walt Disney Company", "sector": "Communication Services", "type": "earnings", "date": "2026-05-06", "headline": "{Co} beats profit and revenue estimates and raises its buyback target", "summary": "{Co} reported adjusted earnings of $1.57 a share on revenue of $25.17 billion, above forecasts of about $1.49 and $24.78 billion. Revenue grew 7% from a year earlier, full-year adjusted earnings growth is now targeted near 12%, and the share-repurchase goal was lifted to at least $8 billion.", "exp": "EPS $1.49 · revenue $24.78B", "prior1m": 4.01, "actual": 7.54, "sp500": 1.46, "explanation": "Disney beat on EPS ($1.57 vs $1.49) and revenue ($25.17B vs $24.78B), pointed to about 12% EPS growth and raised its buyback goal to at least $8B, sending shares up 7.5%. The S&P 500 rose 1.46% on easing Middle East tensions, but Disney beat it by about six points.", "vol": 1.59, "n1": 0.56, "n5": -2.92, "sec": 1.49, "src": ["CNBC"]},
  {"id": "GOOGL-2018-07-18", "ticker": "GOOGL", "company": "Alphabet Inc. (Google)", "sector": "Communication Services", "type": "other", "date": "2018-07-18", "headline": "{Co} hit with record EU fine over Android phone practices", "summary": "European regulators ruled that {co} abused Android's dominance by tying its search app and browser to the Play Store and paying phone makers for exclusive pre-installation of its search app. The penalty is a record, about 4.3 billion euros ($5 billion), and {co} must end the practices within 90 days. {Co} says it will appeal.", "prior1m": 4.64, "actual": -0.01, "sp500": 0.22, "explanation": "The fine had been widely expected beforehand and is small next to Alphabet's roughly $100 billion cash pile, so investors shrugged it off. GOOGL closed flat (-0.01%) while the S&P 500 gained 0.22%.", "vol": 1.43, "n1": -1.14, "n5": 5.2, "sec": -0.29, "src": ["CNBC"]},
  {"id": "GOOGL-2019-04-30", "ticker": "GOOGL", "company": "Alphabet Inc. (Google)", "sector": "Communication Services", "type": "earnings", "date": "2019-04-30", "headline": "{Co} tops profit forecasts but revenue lands about $1B below estimates", "summary": "{Co} reported revenue of $36.34B versus about $37.33B expected, as ad growth slowed to 15% and paid-click growth cooled sharply. EPS excluding a $1.7B European Commission fine was $11.90, above the $10.61 forecast. Hardware sales were also weak.", "exp": "EPS $10.61 · revenue $37.33B", "prior1m": 10.14, "actual": -7.5, "sp500": 0.1, "explanation": "Alphabet fell 7.5% (S&P +0.1%) because the revenue miss, slowing ad growth and weak hardware sales outweighed the EPS beat. The shares had run up about 10% over the prior month, so expectations were high.", "vol": 1.12, "n1": -2.14, "n5": -1.68, "sec": -2.25, "src": ["CNBC", "Motley Fool"]},
  {"id": "GOOGL-2020-02-04", "ticker": "GOOGL", "company": "Alphabet Inc. (Google)", "sector": "Communication Services", "type": "earnings", "date": "2020-02-04", "headline": "{Co} beats profit estimates but misses on revenue", "summary": "{Co} reported earnings of $15.35 a share, far above the roughly $12.50 analysts expected, but revenue of $46.1 billion fell short of the roughly $47 billion forecast. {Co} also broke out YouTube's ad sales for the first time, showing about $15 billion over the full year.", "exp": "EPS $12.53 · revenue $46.94B", "prior1m": 8.89, "actual": -2.51, "sp500": 1.5, "explanation": "Alphabet fell 2.5% the day after its report as investors focused on the revenue miss rather than the big profit beat, while the S&P 500 rose 1.5%, so the stock lagged the market by about 4 points.", "vol": 1.02, "n1": 0.04, "n5": 4.47, "sec": 1.04, "src": ["CNBC"]},
  {"id": "GOOGL-2022-02-02", "ticker": "GOOGL", "company": "Alphabet Inc. (Google)", "sector": "Communication Services", "type": "earnings", "date": "2022-02-02", "headline": "{Co} beats on sales and profit and announces a 20-for-1 stock split", "summary": "{Co} posted quarterly revenue of $75.33B versus about $72.17B expected and EPS of $30.69 versus a $27.34 forecast. It also announced a 20-for-1 split of its shares. YouTube ad sales fell short of forecasts, while the cloud unit came in slightly ahead.", "exp": "EPS $27.34 · revenue $72.17B", "prior1m": -4.98, "actual": 7.52, "sp500": 0.94, "explanation": "Alphabet jumped 7.52% while the S&P gained 0.94%, so most of the move was company-specific. A large beat on revenue and EPS plus the split announcement drew buyers, outweighing the YouTube ad shortfall.", "vol": 1.5, "n1": -3.32, "n5": -4.33, "sec": 2.0, "src": ["CNBC"]},
  {"id": "GOOGL-2023-02-08", "ticker": "GOOGL", "company": "Alphabet Inc. (Google)", "sector": "Communication Services", "type": "product", "date": "2023-02-08", "headline": "{Co}'s AI chatbot Bard gives a wrong answer in its own promotional demo", "summary": "{Co} showed off Bard, its answer to ChatGPT, in a short promotional demo. In it, the chatbot claimed the James Webb telescope took the first pictures of a planet outside our solar system, which was quickly flagged as false. The mistake surfaced hours before {co}'s live event in Paris meant to showcase its AI search plans.", "prior1m": 23.24, "actual": -7.68, "sp500": -1.11, "explanation": "The error fed fears that Alphabet was falling behind Microsoft and OpenAI in AI search, and the company lost about $100 billion in market value. The stock fell 7.7% on a day the S&P 500 slipped 1.1%.", "vol": 2.44, "n1": -4.39, "n5": -2.45, "sec": -3.14, "src": ["Fortune"]},
  {"id": "GOOGL-2024-04-26", "ticker": "GOOGL", "company": "Alphabet Inc. (Google)", "sector": "Communication Services", "type": "earnings", "date": "2024-04-26", "headline": "{Co} beats on sales and profit, starts first-ever dividend, adds $70B buyback", "summary": "{Co} reported quarterly revenue of $80.5 billion, up 15% and above the $78.6 billion analysts expected, with earnings of $1.89 a share versus $1.51 forecast. Cloud and YouTube advertising both topped estimates. The board also declared its first-ever dividend of 20 cents a share and authorized an extra $70 billion share repurchase.", "exp": "EPS $1.51 · revenue $78.59B", "prior1m": 3.95, "actual": 10.22, "sp500": 1.02, "explanation": "Alphabet posted its fastest revenue growth since early 2022, beat EPS estimates by about 25%, and added a first-ever dividend plus a $70 billion buyback. The stock jumped 10.2%, its best day since 2015, against a 1.0% gain for the S&P 500.", "vol": 1.81, "n1": -3.37, "n5": -2.74, "sec": 2.76, "src": ["CNBC"]},
  {"id": "GOOGL-2025-03-18", "ticker": "GOOGL", "company": "Alphabet Inc. (Google)", "sector": "Communication Services", "type": "ma", "date": "2025-03-18", "headline": "{Co} agrees to buy cloud-security startup Wiz in an all-cash $32B deal", "summary": "{Co} signed a definitive agreement to acquire Wiz, a cloud-security startup, for $32B in cash, the largest acquisition in its history. Wiz had earlier walked away from a roughly $23B approach. The deal is subject to regulatory approval and would fold Wiz into the cloud unit.", "prior1m": -11.3, "actual": -2.2, "sp500": -1.07, "explanation": "Alphabet fell 2.2% versus a 1.07% drop in the S&P, so it lagged a weak market by about a point. The talks had been reported the day before, so the surprise was limited, and the shares were already well off their highs.", "vol": 1.97, "n1": 2.0, "n5": 6.16, "sec": -1.4, "src": ["CNBC"]},
  {"id": "GOOGL-2025-05-07", "ticker": "GOOGL", "company": "Alphabet Inc. (Google)", "sector": "Communication Services", "type": "other", "date": "2025-05-07", "headline": "Apple exec tells court Safari searches declined for the first time, blaming AI", "summary": "In the government's antitrust case over {co}'s search business, Apple's services chief testified that searches in the Safari browser had declined for the first time, which he tied to growing use of AI tools. He expects AI search to eventually replace traditional engines, though he said {co}'s engine should remain Safari's default.", "prior1m": 12.11, "actual": -7.26, "sp500": 0.43, "explanation": "Eddy Cue's testimony was read as evidence that AI tools are eroding Alphabet's core search business. The stock fell 7.3%, at one point 9%, while the S&P 500 rose 0.4%; Google said overall query growth in Search continued, including from Apple devices.", "vol": 2.47, "n1": 1.92, "n5": 9.24, "sec": -0.18, "src": ["CNBC", "Fortune"]},
  {"id": "GOOGL-2025-09-03", "ticker": "GOOGL", "company": "Alphabet Inc. (Google)", "sector": "Communication Services", "type": "other", "date": "2025-09-03", "headline": "Judge rules {co} need not sell Chrome in landmark search monopoly case", "summary": "A judge, who had already found that {co} illegally monopolized online search, ruled on penalties. He rejected the government's push to force a Chrome sale, ruled out a forced Android sale, and let {co} keep paying partners like Apple for default placement if deals are not exclusive. {Co} must also share some search data with rivals.", "prior1m": 11.75, "actual": 9.14, "sp500": 0.51, "explanation": "The remedies were far milder than the feared breakup of Chrome or Android, lifting a major legal overhang. Alphabet gained 9.1%, adding roughly $230 billion in value, versus 0.5% for the S&P 500; Apple, which keeps its default-search payments, rose 3.8%.", "vol": 1.4, "n1": 0.71, "n5": 3.69, "sec": 1.67, "src": ["CNBC"]},
  {"id": "GOOGL-2026-04-30", "ticker": "GOOGL", "company": "Alphabet Inc. (Google)", "sector": "Communication Services", "type": "earnings", "date": "2026-04-30", "headline": "{Co}'s cloud sales grow 63% as it lifts its capex plans again", "summary": "{Co} reported revenue of $109.9B against about $107.2B expected, with the cloud unit's sales of $20.0B well above the roughly $18.05B forecast. Adjusted EPS of $2.62 was a cent short of estimates. Full-year capital spending guidance was raised to $180B-$190B.", "exp": "EPS $2.63 · revenue $107.2B · cloud revenue $18.05B", "prior1m": 27.56, "actual": 9.96, "sp500": 1.02, "explanation": "Alphabet rose 9.96% (S&P +1.02%) as accelerating cloud growth outweighed a one-cent EPS miss and higher capex. Meta fell about 9% the same day on its own spending plans, so investors rewarded heavy spending only when paired with visible growth.", "vol": 1.79, "n1": 0.23, "n5": 3.43, "sec": 1.06, "src": ["CNBC", "Motley Fool"]},
  {"id": "GS-2019-01-16", "ticker": "GS", "company": "The Goldman Sachs Group, Inc.", "sector": "Financials", "type": "earnings", "date": "2019-01-16", "headline": "{Co} posts quarterly profit and revenue well above Wall Street forecasts", "summary": "{Co} reported quarterly earnings of $6.04 a share ($4.83 excluding the impact of the U.S. tax overhaul) on $8.08 billion of revenue, versus forecasts near $4.45 and $7.55 billion. Advisory fees rose 56%, and the investing and lending unit brought in about $550 million more than analysts expected.", "exp": "EPS $4.45 · revenue $7.55B", "prior1m": 4.13, "actual": 9.54, "sp500": 0.22, "explanation": "Goldman Sachs beat on both lines, with investing and lending revenue far above forecasts and advisory fees up 56%. The 9.54% gain was its biggest one-day rise since 2009, versus 0.22% for the S&P 500.", "vol": 2.21, "n1": 1.02, "n5": 0.37, "sec": 2.13, "src": ["CNBC"]},
  {"id": "GS-2020-01-29", "ticker": "GS", "company": "The Goldman Sachs Group, Inc.", "sector": "Financials", "type": "other", "date": "2020-01-29", "headline": "{Co} sets higher return targets and a cost-cutting goal at its first investor day", "summary": "At its first investor day, {co} said it aims for a return on tangible equity above 14% within three years, with returns in the mid-teens or higher over the longer term. It also targets $1.3 billion of expense savings through automation and moving jobs to cheaper locations.", "prior1m": 5.17, "actual": -1.01, "sp500": -0.09, "explanation": "Goldman Sachs traded higher before the open but closed down 1.01% (S&P 500 -0.09%): the returns goal was similar to what Morgan Stanley had set earlier that month, and some investors doubted it could grow revenue while cutting costs.", "vol": 1.16, "n1": 1.67, "n5": 1.74, "sec": -0.17, "src": ["CNBC"]},
  {"id": "GS-2020-07-24", "ticker": "GS", "company": "The Goldman Sachs Group, Inc.", "sector": "Financials", "type": "other", "date": "2020-07-24", "headline": "{Co} agrees to pay $3.9 billion to settle a government's claims over the 1MDB scandal", "summary": "{Co} reached a $3.9 billion settlement with Malaysia over bond deals tied to the 1MDB fraud: $2.5 billion in cash plus a guarantee of at least $1.4 billion from seized assets. Malaysia is dropping its criminal charges, though a U.S. settlement is still pending and {co} will materially raise its litigation provisions.", "prior1m": -0.86, "actual": -0.76, "sp500": -0.62, "explanation": "Goldman Sachs slipped 0.76%, in line with the S&P 500's 0.62% decline. The cost was well below the $10 billion worst case some investors had feared (one analyst estimated about $4.5 billion in total), so the news was not a market-moving surprise on its own.", "vol": 3.18, "n1": 0.77, "n5": -1.74, "sec": -0.25, "src": ["CNBC"]},
  {"id": "GS-2022-01-18", "ticker": "GS", "company": "The Goldman Sachs Group, Inc.", "sector": "Financials", "type": "earnings", "date": "2022-01-18", "headline": "{Co} posts quarterly earnings below forecasts as expenses climb sharply", "summary": "{Co} reported quarterly earnings of $10.81 a share against forecasts near $11.76, even though revenue of $12.64 billion topped the $12.08 billion estimate. Operating expenses rose 23% on higher pay and extra litigation reserves, and equities trading revenue came in about $300 million below expectations.", "exp": "EPS $11.76 · revenue $12.08B", "prior1m": -2.03, "actual": -6.97, "sp500": -1.84, "explanation": "Goldman Sachs fell 6.97% on a profit miss driven by a 23% jump in expenses and weak equities trading, despite the revenue beat. Other big banks also fell sharply (Morgan Stanley and JPMorgan about 4% at midday) in a weak market, with the S&P 500 off 1.84%.", "vol": 1.63, "n1": -2.0, "n5": -3.63, "sec": -2.23, "src": ["CNBC"]},
  {"id": "GS-2023-01-17", "ticker": "GS", "company": "The Goldman Sachs Group, Inc.", "sector": "Financials", "type": "earnings", "date": "2023-01-17", "headline": "{Co} reports profit far below forecasts as costs and loan-loss provisions climb", "summary": "{Co} reported quarterly earnings of $3.32 a share against forecasts near $5.48, on revenue of $10.59 billion versus an estimated $10.83 billion. Operating expenses ran about $800 million above expectations, and credit-loss provisions rose to $972 million, roughly 50% above what analysts had projected.", "exp": "EPS $5.48 · revenue $10.83B", "prior1m": 1.44, "actual": -6.44, "sp500": -0.2, "explanation": "Goldman Sachs fell 6.44% (S&P 500 -0.20%) on its biggest earnings shortfall since 2011: EPS was about 39% below consensus because of higher expenses and credit-loss provisions.", "vol": 1.45, "n1": -0.24, "n5": -0.45, "sec": -0.66, "src": ["CNBC"]},
  {"id": "GS-2023-03-10", "ticker": "GS", "company": "The Goldman Sachs Group, Inc.", "sector": "Financials", "type": "macro", "date": "2023-03-10", "headline": "A major tech-focused lender is seized by regulators after a run on deposits", "summary": "Regulators shut down a large California bank that served startups after a failed capital raise and a rapid deposit run. Investors worried that rising interest rates had eroded the value of bond holdings across the banking industry, and large lenders such as {co} came under scrutiny too.", "prior1m": -7.04, "actual": -4.22, "sp500": -1.45, "explanation": "Goldman Sachs fell 4.22%, nearly three times the S&P 500's 1.45% drop, as the Silicon Valley Bank failure raised contagion fears across financials. It fell another 3.7% the next session.", "vol": 1.57, "n1": -3.71, "n5": -7.36, "sec": -1.82, "src": ["CNBC"]},
  {"id": "GS-2024-10-15", "ticker": "GS", "company": "The Goldman Sachs Group, Inc.", "sector": "Financials", "type": "earnings", "date": "2024-10-15", "headline": "{Co} reports quarterly profit and revenue well above analyst forecasts", "summary": "{Co} posted quarterly earnings of $8.40 a share on $12.70 billion of revenue, versus forecasts near $6.89 and $11.8 billion. Equities trading revenue rose 18% to $3.5 billion and investment-banking fees climbed 20%, and the bank said its deal backlog had grown from both the prior quarter and a year earlier.", "exp": "EPS $6.89 · revenue $11.8B", "prior1m": 9.14, "actual": -0.07, "sp500": -0.76, "explanation": "Goldman Sachs beat comfortably yet finished flat (-0.07%) after trading up about 2% earlier: the stock had already risen about 9% over the prior month, and strong reports from big-bank peers days earlier likely set a high bar. It still outperformed the S&P 500, which fell 0.76%.", "vol": 1.74, "n1": 1.43, "n5": -0.78, "sec": 0.21, "src": ["CNBC"]},
  {"id": "GS-2025-10-14", "ticker": "GS", "company": "The Goldman Sachs Group, Inc.", "sector": "Financials", "type": "earnings", "date": "2025-10-14", "headline": "{Co} reports profit and revenue above forecasts on dealmaking and bond trading", "summary": "{Co} earned $12.25 a share on $15.18 billion of revenue, versus forecasts near $11 and $14.1 billion. Investment-banking fees rose 42% and fixed-income trading revenue gained 17%, but equities trading revenue of $3.74 billion was about $160 million short of analysts' estimates.", "exp": "EPS $11 · revenue $14.1B", "prior1m": 0.86, "actual": -2.04, "sp500": -0.16, "explanation": "Goldman Sachs slipped 2.04% (S&P 500 -0.16%) despite the beat: equities trading missed estimates and the shares had already climbed about 37% for the year, leaving little room for disappointment. It was trading about 2% lower before the open.", "vol": 1.34, "n1": -0.37, "n5": -1.53, "sec": 1.1, "src": ["CNBC"]},
  {"id": "GS-2026-07-14", "ticker": "GS", "company": "The Goldman Sachs Group, Inc.", "sector": "Financials", "type": "earnings", "date": "2026-07-14", "headline": "{Co} reports earnings far above forecasts on booming trading and underwriting", "summary": "{Co} earned $20.98 a share on $20.34 billion of revenue, versus analyst forecasts near $14.48 and $16.13 billion. The quarter featured the largest IPO ever and heavy market volatility from a Middle East conflict, both of which fed deal fees and trading revenue.", "exp": "EPS $14.48 · revenue $16.13B", "prior1m": -1.58, "actual": 9.0, "sp500": 0.38, "explanation": "Goldman Sachs gained 9.0% (S&P 500 +0.38%) as revenue ran about $4 billion above consensus and EPS about 45% above. Peers diverged: JPMorgan and Bank of America were up about 2% at midday, while Wells Fargo was down 3% and Citigroup down 5% despite beats.", "vol": 1.96, "n1": 1.06, "n5": -4.78, "sec": 0.2, "src": ["CNBC"]},
  {"id": "GS-2026-10-13", "ticker": "GS", "company": "The Goldman Sachs Group, Inc.", "sector": "Financials", "type": "earnings", "date": "2026-10-13", "headline": "{Co} posts revenue and profit far above forecasts, led by equities trading", "summary": "{Co} reported quarterly earnings of $17.01 a share on $18.68 billion of revenue, versus forecasts near $13.02 and $16.71 billion. Advisory fees hit a record $1.65 billion, but the investment-banking backlog was smaller than in the prior quarter and operating expenses rose 20% to $11.31 billion.", "exp": "EPS $13.02 · revenue $16.71B", "prior1m": -13.14, "actual": -0.23, "sp500": -0.02, "explanation": "Goldman Sachs closed down 0.23% (S&P 500 -0.02%) after a pre-market pop of about 3.6% faded. The shrinking deal backlog and 20% higher expenses likely tempered the huge beat, and the CEO had to address reports of a succession plan on the call.", "vol": 1.87, "n1": -1.48, "n5": -0.8, "sec": -0.42, "src": ["CNBC"]},
  {"id": "JPM-2020-04-14", "ticker": "JPM", "company": "JPMorgan Chase & Co.", "sector": "Financials", "type": "earnings", "date": "2020-04-14", "headline": "{Co} profit is down 69% as it stockpiles $6.8B for expected loan losses", "summary": "{Co} reported earnings of 78 cents a share against analyst forecasts of about $1.84, on profit of $2.9B, and revenue also fell short of expectations. It added $6.8B to its loan-loss reserves, even as trading revenue hit a record $7.2B. Management also trimmed its net interest income outlook for the year to about $55.5B.", "exp": "EPS $1.84 · revenue $29.67B", "prior1m": -5.5, "actual": -2.74, "sp500": 3.06, "explanation": "JPMorgan's EPS missed badly because of the $6.8B reserve build, and management warned of larger builds ahead while cutting NII guidance. The stock gave up early gains and fell 2.74% even as the S&P 500 rose 3.06%; record trading revenue could not offset credit worries.", "vol": 5.32, "n1": -4.93, "n5": -6.75, "sec": 0.44, "src": ["CNBC"]},
  {"id": "JPM-2022-01-14", "ticker": "JPM", "company": "JPMorgan Chase & Co.", "sector": "Financials", "type": "earnings", "date": "2022-01-14", "headline": "{Co} beats profit forecasts but projects 8% higher costs on inflation and investment", "summary": "{Co} posted earnings of $3.33 a share on $30.4B of revenue, ahead of forecasts of about $3.01 and $29.9B, helped by a $1.8B release of loan-loss reserves. Management guided full-year expenses up about 8% to roughly $77B, citing inflationary pressures and $3.5B of new investments, and put net interest income near $50B.", "exp": "EPS $3.01 · revenue $29.9B", "prior1m": 6.53, "actual": -6.15, "sp500": 0.08, "explanation": "JPMorgan beat estimates, but about $1.8B of the profit came from reserve releases, and the expense guide of roughly $77B (up 8%) pointed to lower returns ahead. The stock fell 6.2% on a flat S&P 500 as investors focused on costs, not the beat.", "vol": 1.28, "n1": -4.19, "n5": -8.2, "sec": -1.04, "src": ["CNBC"]},
  {"id": "JPM-2023-05-01", "ticker": "JPM", "company": "JPMorgan Chase & Co.", "sector": "Financials", "type": "ma", "date": "2023-05-01", "headline": "Regulators seize First Republic and sell it to {co}", "summary": "{Co} will assume about $92B of First Republic's deposits and most of its assets, including roughly $173B of loans, after an FDIC-run auction. The FDIC will share losses on acquired mortgage and commercial loans and provide $50B of financing. {Co} expects a one-time gain of about $2.6B and over $500M of added annual profit.", "prior1m": 7.26, "actual": 2.14, "sp500": -0.04, "explanation": "The deal gave JPMorgan a large deposit franchise with FDIC loss-sharing, a $2.6B one-time gain and over $500M of added annual profit, and it eased fears about the regional-bank crisis. The stock rose 2.14% while the S&P 500 was flat (-0.04%), so the deal drove the outperformance.", "vol": 1.88, "n1": -1.61, "n5": -2.92, "sec": -0.27, "src": ["CNBC"]},
  {"id": "JPM-2023-06-12", "ticker": "JPM", "company": "JPMorgan Chase & Co.", "sector": "Financials", "type": "other", "date": "2023-06-12", "headline": "{Co} agrees to settle Epstein victims' class action, reportedly for $290M", "summary": "{Co} reached an agreement in principle to resolve a class action from women who accused {co} of enabling Jeffrey Epstein's abuse while serving him as a client. The roughly $290M payment, per a person familiar with it, carries no admission of liability and needs court approval. A separate suit by the U.S. Virgin Islands remains pending.", "prior1m": 3.37, "actual": -0.01, "sp500": 0.93, "explanation": "The roughly $290M settlement is small next to JPMorgan's multibillion-dollar quarterly profits and carries no admission of liability, so investors shrugged it off. The stock closed flat (-0.01%) while the S&P 500 gained 0.93%.", "vol": 1.77, "n1": 0.72, "n5": 1.09, "sec": -0.03, "src": ["CNBC"]},
  {"id": "JPM-2024-04-12", "ticker": "JPM", "company": "JPMorgan Chase & Co.", "sector": "Financials", "type": "earnings", "date": "2024-04-12", "headline": "{Co} beats profit forecasts but keeps its interest income outlook unchanged", "summary": "{Co} posted earnings of $4.44 a share, above analyst forecasts of about $4.11, on revenue of $42.6B. However, it held its full-year net interest income target near $90B, while some investors had hoped for an increase of $2B to $3B. Provisions for credit losses came in well below expectations.", "exp": "EPS $4.11 · revenue $41.85B · provisions $2.7B", "prior1m": 3.79, "actual": -6.47, "sp500": -1.46, "explanation": "JPMorgan beat on earnings and provisions, but its roughly $90B net interest income target was not raised as some investors had hoped; one analyst said the outlook would likely disappoint. The stock fell 6.47%, far more than the S&P 500's 1.46% dip.", "vol": 0.87, "n1": 0.05, "n5": 1.65, "sec": -1.33, "src": ["CNBC"]},
  {"id": "JPM-2024-05-20", "ticker": "JPM", "company": "JPMorgan Chase & Co.", "sector": "Financials", "type": "other", "date": "2024-05-20", "headline": "{Co} lifts interest income outlook but flags higher costs at its investor event", "summary": "At its investor day, {co} raised its net interest income forecast excluding markets to about $91B from $89B and put full-year expenses near $92B, versus $85.7B the year before. Its CEO said he was cautiously pessimistic on the economy and that {co} would not buy back much stock at current prices.", "prior1m": 13.72, "actual": -4.5, "sp500": 0.09, "explanation": "JPMorgan had gained about 14% over the prior month, so a higher expense outlook, the CEO's refusal to buy back much stock at current prices and his cautious tone weighed on it. It fell 4.5% while the S&P 500 was flat (+0.09%), then rebounded 2% the next day.", "vol": 1.22, "n1": 2.01, "n5": 2.0, "sec": -1.37, "src": ["CNBC"]},
  {"id": "JPM-2024-11-06", "ticker": "JPM", "company": "JPMorgan Chase & Co.", "sector": "Financials", "type": "macro", "date": "2024-11-06", "headline": "Trump wins the White House; bank rules and dealmaking policy are in play for {co}", "summary": "A Trump presidency, with Republicans also poised to take the Senate, put bank regulation, including proposed higher capital rules, and merger policy up for change. {Co} is the largest U.S. bank, with big investment banking and trading arms exposed to such changes, though policy details were still unknown.", "prior1m": 4.86, "actual": 11.54, "sp500": 2.53, "explanation": "Trump's win set off a rally in bank stocks on hopes of lighter regulation, softer capital rules and a revival in dealmaking. JPMorgan surged 11.54% versus the S&P 500's 2.53% (the index's best post-election day on record), as large banks were seen among the biggest beneficiaries.", "vol": 1.31, "n1": -4.32, "n5": -2.39, "sec": 6.08, "src": ["CNBC"]},
  {"id": "JPM-2025-04-03", "ticker": "JPM", "company": "JPMorgan Chase & Co.", "sector": "Financials", "type": "macro", "date": "2025-04-03", "headline": "White House announces far-reaching tariffs on nearly all trading partners", "summary": "The White House unveiled a sweeping tariff plan with a 10% baseline duty on imports from almost every country and much steeper rates for dozens of trading partners. Economists debated how slower global growth or recession risk could affect consumer spending, loan demand and dealmaking at big lenders like {co}.", "prior1m": -7.12, "actual": -6.97, "sp500": -4.84, "explanation": "The tariff plan, announced after the prior day's close, stoked recession fears that threaten loan growth, credit quality and investment banking. JPMorgan fell 6.97%, more than the S&P 500's 4.84% drop, as banks are growth-sensitive; Citigroup and Bank of America fell even more.", "vol": 1.53, "n1": -8.05, "n5": -0.69, "sec": -4.92, "src": ["CNBC"]},
  {"id": "JPM-2025-07-15", "ticker": "JPM", "company": "JPMorgan Chase & Co.", "sector": "Financials", "type": "earnings", "date": "2025-07-15", "headline": "{Co} beats forecasts on trading and dealmaking and lifts its interest income outlook", "summary": "{Co} reported $5.24 a share, or $4.96 excluding a $774M tax benefit, against forecasts of about $4.48, on revenue of $45.7B versus about $44.1B expected. Fixed-income trading revenue rose 14% to $5.7B and investment banking fees beat estimates by about $450M. {Co} raised its full-year net interest income target to about $95.5B.", "exp": "EPS $4.48 · revenue $44.06B", "prior1m": 8.96, "actual": -0.74, "sp500": -0.4, "explanation": "JPMorgan beat comfortably, but the stock had already climbed about 19% for the year and about 9% in the prior month, so strong results were largely priced in. It slipped 0.7% against a 0.4% dip in the S&P 500.", "vol": 1.24, "n1": -0.25, "n5": 1.7, "sec": -1.71, "src": ["CNBC"]},
  {"id": "JPM-2025-12-09", "ticker": "JPM", "company": "JPMorgan Chase & Co.", "sector": "Financials", "type": "other", "date": "2025-12-09", "headline": "{Co} warns expenses will reach about $105B, well above analyst estimates", "summary": "At an industry conference, an executive at {co} said full-year expenses should be about $105B, versus roughly $100B in analyst models, citing growth costs, card marketing and investment in branches and AI. She also called consumers a little more fragile and expected unemployment to edge higher.", "exp": "Full-year expenses ~$100B", "prior1m": 0.32, "actual": -4.66, "sp500": -0.09, "explanation": "JPMorgan's roughly $105B expense forecast was about $5B above analyst models, and the cautious comments on consumers and unemployment added to the unease. It fell 4.7%, the biggest drop in the Dow that day, while the S&P 500 was flat (-0.09%); it rebounded 3.2% the next session.", "vol": 1.16, "n1": 3.19, "n5": 5.0, "sec": -0.37},
  {"id": "KO-2018-08-31", "ticker": "KO", "company": "The Coca-Cola Company", "sector": "Consumer Staples", "type": "ma", "date": "2018-08-31", "headline": "{Co} agrees to buy Costa coffee chain from Whitbread for £3.9 billion", "summary": "{Co} announced a deal to acquire UK-based coffee chain Costa from Whitbread for £3.9 billion, a major step into coffee and hot beverages. The purchase gives {co} thousands of stores plus a vending machine network, in a category where it has had little presence.", "prior1m": -2.77, "actual": -0.85, "sp500": 0.01, "explanation": "Coca-Cola agreed to buy Costa for £3.9 billion, its push into coffee. The reaction was muted: the stock slipped 0.85% on about 2x normal volume (it had also fallen 0.84% the prior day) while the S&P 500 was flat (+0.01%).", "vol": 0.71, "n1": 0.43, "n5": 3.34, "sec": -0.04},
  {"id": "KO-2019-02-14", "ticker": "KO", "company": "The Coca-Cola Company", "sector": "Consumer Staples", "type": "earnings", "date": "2019-02-14", "headline": "{Co} meets profit forecasts but guides to flat earnings per share", "summary": "{Co} reported adjusted earnings of $0.43 per share, in line with analyst forecasts, with organic revenue up 5%. Its annual guidance, however, calls for adjusted EPS growth of between -1% and +1% and organic revenue growth of about 4%, with currency a heavy drag.", "exp": "EPS $0.43", "prior1m": 5.18, "actual": -8.44, "sp500": -0.27, "explanation": "Coca-Cola's $0.43 EPS matched consensus, but its 2019 outlook of flat comparable EPS (-1% to +1%) and about 4% organic growth, below the 5% just reported, disappointed after a 5.2% prior-month run-up. The stock fell 8.44% on 4.5x normal volume versus -0.27% for the S&P 500.", "vol": 1.09, "n1": -0.77, "n5": -0.68, "sec": -1.12, "src": ["SEC filing"]},
  {"id": "KO-2019-07-23", "ticker": "KO", "company": "The Coca-Cola Company", "sector": "Consumer Staples", "type": "earnings", "date": "2019-07-23", "headline": "{Co} beats profit forecast and raises annual organic growth guidance", "summary": "{Co} reported adjusted earnings of $0.63 per share, a penny above analyst forecasts, as organic revenue rose 6% on balanced volume and pricing gains, with every operating segment contributing. It raised its guidance for organic revenue and operating income growth while leaving its EPS guidance unchanged.", "exp": "EPS $0.62", "prior1m": -0.64, "actual": 6.07, "sp500": 0.68, "explanation": "Coca-Cola beat EPS consensus by a cent, but the 6% organic growth with every segment contributing and the raised organic revenue (to 5%) and operating-income guidance drove the reaction. The stock rose 6.07% on 3.3x normal volume versus +0.68% for the S&P 500.", "vol": 0.84, "n1": -1.01, "n5": -1.12, "sec": 0.72, "src": ["SEC filing"]},
  {"id": "KO-2020-08-28", "ticker": "KO", "company": "The Coca-Cola Company", "sector": "Consumer Staples", "type": "other", "date": "2020-08-28", "headline": "{Co} unveils reorganization and buyouts for about 4,000 North American staff", "summary": "{Co} said it will reorganize into new regional operating units supported by a shared services organization, aiming to move faster and execute locally. A voluntary separation program will first go to roughly 4,000 employees in the U.S., Canada and Puerto Rico, and {co} expects charges of $350 million to $550 million.", "prior1m": -0.52, "actual": 3.32, "sp500": 0.67, "explanation": "Coca-Cola announced a streamlined structure of nine operating units with voluntary buyouts, booking $350-550 million of severance-related costs. The stock rose 3.32% on 1.4x volume versus +0.67% for the S&P 500 and +0.3% to +1.1% for PepsiCo, P&G and Mondelez.", "vol": 1.49, "n1": -0.6, "n5": 2.43, "sec": 0.89, "src": ["SEC filing"]},
  {"id": "KO-2021-04-19", "ticker": "KO", "company": "The Coca-Cola Company", "sector": "Consumer Staples", "type": "earnings", "date": "2021-04-19", "headline": "{Co} beats profit forecast but keeps annual guidance unchanged", "summary": "{Co} reported adjusted earnings of $0.55 per share versus about $0.50 expected, with organic revenue up 6% even though global unit case volume was flat and away-from-home channels stayed under pressure. Management said it remained confident in its guidance for high-single-digit organic growth.", "exp": "EPS $0.50", "prior1m": 4.8, "actual": 0.6, "sp500": -0.53, "explanation": "Coca-Cola beat EPS consensus ($0.55 vs $0.50) but held its outlook, lost value share and had already gained 4.8% in the prior month, so the reaction was small: +0.60% versus -0.53% for the S&P 500.", "vol": 0.99, "n1": 0.31, "n5": -0.63, "sec": -0.39, "src": ["SEC filing"]},
  {"id": "KO-2023-10-24", "ticker": "KO", "company": "The Coca-Cola Company", "sector": "Consumer Staples", "type": "earnings", "date": "2023-10-24", "headline": "{Co} beats profit forecast and raises annual growth guidance", "summary": "{Co} reported adjusted earnings of $0.74 per share versus about $0.69 expected, with organic revenue up 11% on price/mix growth and unit case volume up 2%. It raised its guidance for organic revenue growth to 10% to 11% and for adjusted EPS growth to 7% to 8%.", "exp": "EPS $0.69", "prior1m": -6.11, "actual": 2.88, "sp500": 0.73, "explanation": "Coca-Cola beat EPS consensus ($0.74 vs $0.69) and raised guidance after a 6.1% slide in the prior month, so the stock rose 2.88% on 1.5x normal volume versus +0.73% for the S&P 500.", "vol": 0.97, "n1": 0.86, "n5": 1.53, "sec": 0.85, "src": ["SEC filing"]},
  {"id": "KO-2024-07-23", "ticker": "KO", "company": "The Coca-Cola Company", "sector": "Consumer Staples", "type": "earnings", "date": "2024-07-23", "headline": "{Co} tops profit forecast on 15% organic growth and lifts outlook", "summary": "{Co} reported adjusted earnings of $0.84 per share versus about $0.80 expected, with organic revenue up 15% as pricing in high-inflation markets and the timing of concentrate shipments boosted sales. It raised its guidance for annual organic revenue growth to 9% to 10%.", "exp": "EPS $0.80", "prior1m": 3.19, "actual": 0.29, "sp500": -0.16, "explanation": "Coca-Cola beat EPS consensus ($0.84 vs $0.80) and raised guidance, but much of the 15% organic growth came from inflation-driven pricing and shipment timing, and the stock had gained 3.2% in the prior month. It edged up 0.29% while the S&P 500 fell 0.16%.", "vol": 0.68, "n1": 1.31, "n5": 4.19, "sec": -0.36, "src": ["SEC filing"]},
  {"id": "KO-2025-02-11", "ticker": "KO", "company": "The Coca-Cola Company", "sector": "Consumer Staples", "type": "earnings", "date": "2025-02-11", "headline": "{Co} beats profit forecast and guides to 5% to 6% organic growth", "summary": "{Co} reported adjusted earnings of $0.55 per share versus about $0.51 expected, with organic revenue up 14% in the period. Its annual guidance calls for organic revenue growth of 5% to 6% and adjusted EPS growth of 2% to 3%, with currency a 6% to 7% headwind to EPS.", "exp": "EPS $0.51", "prior1m": 5.7, "actual": 4.73, "sp500": 0.03, "explanation": "Coca-Cola beat EPS consensus ($0.55 vs $0.51) on 14% organic growth, and guidance implied 8% to 10% currency-neutral EPS growth despite the currency drag. The stock rose 4.73% on 2x normal volume while the S&P 500 was flat (+0.03%).", "vol": 0.98, "n1": 1.64, "n5": 3.65, "sec": 0.96, "src": ["SEC filing"]},
  {"id": "KO-2026-07-17", "ticker": "KO", "company": "The Coca-Cola Company", "sector": "Consumer Staples", "type": "other", "date": "2026-07-17", "headline": "Ransomware attack halts U.S. production at {co}'s fairlife dairy unit", "summary": "{Co} disclosed that its fairlife dairy business suffered unauthorized third-party access to systems, including production systems, in a ransomware event, and that U.S. production is temporarily suspended. {Co} said product quality and safety were not affected but that the full scope and impact were not yet known.", "prior1m": 5.78, "actual": -3.96, "sp500": -1.01, "explanation": "Coca-Cola's 8-K, filed after the close on Jul 16, said fairlife's US production was suspended with impact unknown. The stock fell 3.96% on 1.6x volume, far worse than the S&P 500 (-1.01%), PepsiCo (-1.7%) and P&G (-1.0%), though staples as a group were also weak.", "vol": 1.39, "n1": 0.69, "n5": 0.85, "sec": -0.72, "src": ["SEC filing"]},
  {"id": "KO-2026-07-28", "ticker": "KO", "company": "The Coca-Cola Company", "sector": "Consumer Staples", "type": "earnings", "date": "2026-07-28", "headline": "{Co} beats profit forecast and raises annual guidance on 5% volume growth", "summary": "{Co} reported adjusted earnings of $0.97 per share versus about $0.92 expected, with organic revenue up 6% and global unit case volume up 5%. It raised its guidance, now expecting organic revenue growth of about 5% and adjusted EPS growth of 9% to 10%.", "exp": "EPS $0.92", "prior1m": 1.74, "actual": 5.0, "sp500": 0.21, "explanation": "Coca-Cola beat EPS consensus ($0.97 vs $0.92), grew unit case volume 5% and raised its organic growth guidance to about 5% from 4%-5% and EPS growth to 9%-10% from 8%-9%. The stock rose 5.0% on 2.1x volume; the S&P 500 gained 0.21%.", "vol": 1.49, "n1": 0.92, "n5": -1.94, "sec": 1.99, "src": ["SEC filing"]},
  {"id": "LLY-2018-07-24", "ticker": "LLY", "company": "Eli Lilly and Company", "sector": "Healthcare", "type": "earnings", "date": "2018-07-24", "headline": "{Co} beats profit and revenue forecasts, lifts annual EPS outlook", "summary": "{Co} reported quarterly adjusted profit of $1.50 per share on $6.4 billion in revenue, ahead of analyst expectations, and raised its full-year earnings forecast. {Co} also announced an $8 billion share buyback and said it will pursue a stock-market listing for its animal-health unit.", "exp": "EPS $1.30 · revenue $6.05B", "prior1m": 3.45, "actual": 5.03, "sp500": 0.48, "explanation": "Eli Lilly beat on both lines (adjusted EPS $1.50 vs about $1.30; revenue $6.36B vs about $6.05B), lifted its 2018 EPS guide to $5.40-$5.50 and added an $8B buyback and Elanco IPO plan, so the stock gained about 5% while the S&P 500 rose only 0.5%.", "vol": 0.88, "n1": 3.3, "n5": 5.85, "sec": 0.91, "src": ["CNBC"]},
  {"id": "LLY-2019-07-30", "ticker": "LLY", "company": "Eli Lilly and Company", "sector": "Healthcare", "type": "earnings", "date": "2019-07-30", "headline": "{Co} posts roughly in-line sales and only slightly lifts its annual profit forecast", "summary": "{Co} said quarterly revenue grew about 1% to $5.64 billion, essentially matching analyst estimates, with adjusted profit of $1.50 per share. {Co} nudged up its full-year adjusted EPS range but left its revenue outlook unchanged, as generic competition cut sharply into sales of its erectile-dysfunction drug.", "exp": "revenue $5.65B", "prior1m": -1.87, "actual": -0.03, "sp500": -0.26, "explanation": "Eli Lilly's results were in line (non-GAAP EPS guide raised only to $5.67-$5.77 from $5.60-$5.70, revenue guide unchanged) and Cialis sales collapsed on generics. With little new for investors, the stock ended flat (-0.03%) versus the S&P 500's -0.26%.", "vol": 1.31, "n1": 0.24, "n5": 2.49, "sec": -0.43},
  {"id": "LLY-2020-10-27", "ticker": "LLY", "company": "Eli Lilly and Company", "sector": "Healthcare", "type": "earnings", "date": "2020-10-27", "headline": "{Co} misses profit and revenue forecasts as diabetes drug demand softens", "summary": "{Co} posted adjusted profit of $1.54 per share on $5.74 billion in revenue, both below analyst forecasts, as sales of its diabetes drug Trulicity cooled and Covid-19 treatment development costs rose. {Co} kept its annual revenue outlook but said the top of the range depends on revenue from Covid-19 treatments.", "exp": "EPS $1.71 · revenue $5.88B", "prior1m": -5.7, "actual": -6.92, "sp500": -0.3, "explanation": "Eli Lilly missed on EPS ($1.54 vs $1.71) and revenue ($5.74B vs $5.88B), hurt by softer Trulicity demand and about $400M of Covid-19 R&D spending, with the top of its revenue guide reliant on Covid-19 treatments. The stock fell 6.9% while the S&P 500 slipped just 0.3%.", "vol": 1.53, "n1": -0.45, "n5": -0.7, "sec": -0.68, "src": ["CNBC"]},
  {"id": "LLY-2021-03-15", "ticker": "LLY", "company": "Eli Lilly and Company", "sector": "Healthcare", "type": "other", "date": "2021-03-15", "headline": "{Co} releases full mid-stage Alzheimer's data for its antibody donanemab", "summary": "{Co} disclosed detailed Phase 2 results for donanemab. The primary composite score, announced weeks earlier, declined 32% less than on placebo, but the CDR-SB scale showed no significant difference at the end, and brain swelling occurred in roughly a quarter of patients. {Co} said confirming the findings would take about two years in a larger ongoing study.", "prior1m": 0.38, "actual": -9.09, "sp500": 0.65, "explanation": "Eli Lilly fell 9.09% on 3.6x normal volume while the S&P 500 rose 0.65%. The January topline had lifted the stock about 12%, so expectations were high; the full data showed a modest primary win, a missed key secondary and frequent brain swelling, and Citi said it fell short.", "vol": 2.27, "n1": 0.92, "n5": -1.76, "sec": 0.69},
  {"id": "LLY-2023-01-20", "ticker": "LLY", "company": "Eli Lilly and Company", "sector": "Healthcare", "type": "fda", "date": "2023-01-20", "headline": "FDA rejects accelerated approval of {co}'s Alzheimer's drug donanemab", "summary": "The FDA issued a complete response letter for {co}'s donanemab, an amyloid-targeting Alzheimer's therapy, declining accelerated approval. The agency cited too few patients with at least 12 months of exposure and asked for data on at least 100 such patients. {Co} said its full-year financial guidance is unchanged.", "prior1m": -1.87, "actual": -1.43, "sp500": 1.89, "explanation": "Lilly released the rejection after Thursday's close, so Friday was the reaction day. Eli Lilly fell 1.43% on 2.7x normal volume while the S&P 500 rallied 1.89%; unchanged guidance and a Phase 3 readout still due within months limited the damage.", "vol": 1.49, "n1": -1.12, "n5": -1.15, "sec": 0.5, "src": ["company release"]},
  {"id": "LLY-2023-11-08", "ticker": "LLY", "company": "Eli Lilly and Company", "sector": "Healthcare", "type": "fda", "date": "2023-11-08", "headline": "FDA approves {co}'s Zepbound for chronic weight management", "summary": "The FDA approved {co}'s Zepbound (tirzepatide), a once-weekly injection for adults with obesity, or overweight with a weight-related condition, alongside diet and exercise. It shares its active ingredient with the diabetes drug Mounjaro and gives {co} a direct rival to Novo Nordisk's Wegovy. {Co} set a list price near $1,060 per month.", "prior1m": 6.14, "actual": 3.2, "sp500": 0.1, "explanation": "Winning U.S. approval for tirzepatide in obesity, a market seen as huge, helped send Eli Lilly up 3.20% on 2.3x normal volume while the S&P 500 was flat (+0.10%). The approval came midday and the stock, up less than 1% shortly afterward, built its gain through the afternoon.", "vol": 1.79, "n1": -4.49, "n5": -4.94, "sec": -0.14, "src": ["CNBC", "company release"]},
  {"id": "LLY-2024-07-08", "ticker": "LLY", "company": "Eli Lilly and Company", "sector": "Healthcare", "type": "ma", "date": "2024-07-08", "headline": "{Co} agrees to buy an inflammatory-bowel-disease drug developer for $3.2 billion", "summary": "{Co} said it will acquire Morphic for $57 per share in cash, about $3.2 billion in total, a premium of roughly 79% to the target's last close. The deal adds an oral drug candidate in mid-stage testing for ulcerative colitis and Crohn's disease to {co}'s immunology pipeline.", "prior1m": 9.96, "actual": 0.38, "sp500": 0.1, "explanation": "Acquirers usually move little on tuck-in deals, and a $3.2 billion cash purchase was well under 1% of Eli Lilly's market value, so it barely mattered for the stock. Shares edged up 0.38%, in line with the S&P 500's +0.1%.", "vol": 1.55, "n1": 1.58, "n5": 3.54, "sec": -0.11},
  {"id": "LLY-2026-02-04", "ticker": "LLY", "company": "Eli Lilly and Company", "sector": "Healthcare", "type": "earnings", "date": "2026-02-04", "headline": "{Co} beats on obesity-drug sales and guides next-year revenue above forecasts", "summary": "{Co} reported quarterly revenue of $19.3 billion versus about $18.0 billion expected, and adjusted EPS of $7.54 against $6.67. It guided next-year revenue to $80-83 billion, well above the roughly $77.6 billion consensus, even while expecting global prices to fall by a low-to-mid-teens percentage.", "prior1m": -7.12, "actual": 10.33, "sp500": -0.51, "explanation": "Eli Lilly jumped 10.33% (S&P 500 -0.51%) after a large beat and guidance above consensus. Mounjaro revenue more than doubled (+110%) and a 46% volume increase outweighed a 5% price decline.", "vol": 1.91, "n1": -7.79, "n5": -8.3, "sec": 1.25, "src": ["CNBC", "company release"]},
  {"id": "LLY-2026-04-01", "ticker": "LLY", "company": "Eli Lilly and Company", "sector": "Healthcare", "type": "fda", "date": "2026-04-01", "headline": "FDA approves {co}'s Foundayo, a GLP-1 weight-loss pill with no food rules", "summary": "The FDA approved {co}'s Foundayo (orforglipron), a once-daily GLP-1 pill for weight management in adults with obesity, with no food or water restrictions. It came 50 days after filing under a priority-voucher program, well ahead of the goal date. The label has a boxed warning for thyroid tumors, and a rival oral GLP-1 was already on sale.", "prior1m": -12.57, "actual": 3.78, "sp500": 0.72, "explanation": "The approval landed midday, nearly ten months ahead of the FDA's goal date, giving Eli Lilly an oral obesity pill to match Novo's Wegovy pill. The stock rebounded 3.78% on 2.2x normal volume after a roughly 12.6% slide in the prior month, outpacing the S&P 500's 0.72% gain.", "vol": 2.62, "n1": -1.98, "n5": 0.07, "sec": 0.76, "src": ["CNBC", "company release"]},
  {"id": "LLY-2026-08-28", "ticker": "LLY", "company": "Eli Lilly and Company", "sector": "Healthcare", "type": "fda", "date": "2026-08-28", "headline": "FDA adds heart-risk-reduction indication to {co}'s Mounjaro label", "summary": "The FDA approved {co}'s Mounjaro to cut major cardiovascular events in adults with type 2 diabetes at high risk, which {co} says makes it the first GIP/GLP-1 drug with that claim. The approval rests on a previously reported 13,299-patient trial against Trulicity that showed 8% fewer events (hazard ratio 0.92), meeting non-inferiority but not superiority.", "prior1m": -1.79, "actual": -0.13, "sp500": -0.25, "explanation": "Eli Lilly closed down 0.13% versus the S&P 500's 0.25% decline, a muted reaction. Investors had largely anticipated the approval, and the label rests on non-inferiority to Trulicity (hazard ratio 0.92, superiority not established), so it added little new information.", "vol": 2.2, "n1": -1.52, "n5": -2.15, "sec": -0.24, "src": ["CNBC", "company release"]},
  {"id": "META-2018-03-19", "ticker": "META", "company": "Meta Platforms, Inc.", "sector": "Communication Services", "type": "other", "date": "2018-03-19", "headline": "Reports say a political consultancy obtained data on 50 million users of {co}'s platform", "summary": "Newspaper investigations allege that Cambridge Analytica, a consultancy that worked on political campaigns, obtained data on about 50 million users of {co}'s platform through a personality-quiz app. {Co} says no systems were breached and that it has suspended the firm. Lawmakers are calling for executives to testify.", "prior1m": 4.36, "actual": -6.77, "sp500": -1.42, "explanation": "Facebook (now Meta) fell 6.77% as the data-misuse reports raised fears of regulatory action and tougher privacy rules, wiping out roughly $36 billion of market value. The S&P 500 dropped 1.42% with tech weak, but Facebook fell nearly five times as much.", "name": "Facebook", "vol": 1.75, "n1": -2.56, "n5": -7.24, "src": ["CNBC", "Fortune"], "sec": null},
  {"id": "META-2018-04-26", "ticker": "META", "company": "Meta Platforms, Inc.", "sector": "Communication Services", "type": "earnings", "date": "2018-04-26", "headline": "{Co} posts sales and profit well above forecasts in first report since a data scandal", "summary": "{Co} reported quarterly revenue of $11.97 billion and EPS of $1.69, well above analyst forecasts of about $11.4 billion and $1.35. Daily users reached 1.45 billion, in line with expectations, even as a user-data controversy weighed on {co}'s reputation.", "exp": "EPS $1.35 · revenue $11.4B", "prior1m": 0.19, "actual": 9.06, "sp500": 1.04, "explanation": "Facebook's first-quarter results beat on both lines and showed that users and advertisers had stuck around despite the Cambridge Analytica scandal, so relief buying lifted the stock 9.06% versus +1.04% for the S&P 500.", "name": "Facebook", "vol": 2.25, "n1": -0.33, "n5": -0.08, "src": ["CNBC"], "sec": null},
  {"id": "META-2019-01-31", "ticker": "META", "company": "Meta Platforms, Inc.", "sector": "Communication Services", "type": "earnings", "date": "2019-01-31", "headline": "{Co} tops profit and sales forecasts but warns of much higher spending ahead", "summary": "{Co} reported quarterly EPS of $2.38 and revenue of $16.91 billion, both above consensus, with daily users of 1.52 billion in line with forecasts. Management said total expenses would grow 40% to 50% in the coming year and that revenue growth would slow in the next quarter.", "exp": "EPS $2.19 · revenue $16.39B", "prior1m": 12.93, "actual": 10.82, "sp500": 0.86, "explanation": "Facebook's beat and record profit outweighed the spending warning, and the stock jumped 10.82% (S&P 500 +0.86%) on a volume spike of over 3x average, extending a rebound that had already added about 13% in the prior month.", "name": "Facebook", "vol": 2.61, "n1": -0.59, "n5": -0.19, "sec": 4.08, "src": ["CNBC"]},
  {"id": "META-2019-06-18", "ticker": "META", "company": "Meta Platforms, Inc.", "sector": "Communication Services", "type": "product", "date": "2019-06-18", "headline": "{Co} announces Libra, a global digital currency run with payments and tech partners", "summary": "{Co} unveiled Libra, a digital currency backed by a reserve of real assets, along with a Calibra wallet for its apps. An independent association of partners including Visa, PayPal, Uber and Lyft will govern it. The plan had been widely reported in the days before the official reveal.", "prior1m": 2.0, "actual": -0.29, "sp500": 0.97, "explanation": "Facebook (now Meta) closed down 0.29% while the S&P 500 rose 0.97%. The stock had climbed about 4% the session before on anticipation, and early gains faded on the reveal, a buy-the-rumor, sell-the-news pattern, with a multi-year build-out and regulators still ahead.", "name": "Facebook", "vol": 1.9, "n1": -0.53, "n5": 0.2, "sec": 0.55, "src": ["CNBC"]},
  {"id": "META-2020-04-22", "ticker": "META", "company": "Meta Platforms, Inc.", "sector": "Communication Services", "type": "ma", "date": "2020-04-22", "headline": "{Co} agrees to invest $5.7 billion for a near-10% stake in India's Jio Platforms", "summary": "{Co} will pay $5.7 billion for a 9.99% stake in Jio Platforms, a unit of Reliance Industries, making it Jio's largest minority shareholder. The deal also pairs WhatsApp, which has more than 400 million users in India, with Reliance's JioMart small-business initiative so people can shop from local merchants in the app.", "prior1m": 14.07, "actual": 6.72, "sp500": 2.29, "explanation": "Facebook (now Meta) rose 6.72% as investors liked the big strategic bet on WhatsApp commerce in India, where WhatsApp has over 400 million users. That beat a broad bounce (S&P 500 +2.29%) after the prior day's oil-driven rout, so the stock clearly outperformed the rebound.", "name": "Facebook", "vol": 3.96, "n1": 1.56, "n5": 6.53, "sec": 2.69, "src": ["CNBC"]},
  {"id": "META-2022-09-13", "ticker": "META", "company": "Meta Platforms, Inc.", "sector": "Communication Services", "type": "macro", "date": "2022-09-13", "headline": "Inflation reading comes in hotter than forecast, firming the case for big Fed hikes", "summary": "Consumer prices rose 0.1% for the month against an expected decline, core prices rose 0.6% against a 0.3% forecast, and the annual rate was 8.3%. Some forecasters now expect the Fed's next rate hike to be a full percentage point. {Co} is a long-duration growth stock whose valuation is highly sensitive to interest rates.", "exp": "CPI -0.1% m/m · core +0.3% m/m · CPI 8.0% y/y", "prior1m": -6.39, "actual": -9.37, "sp500": -4.32, "explanation": "Meta fell 9.37%, more than double the S&P 500's 4.32% drop, because the hot CPI pointed to higher-for-longer Fed rates, which hit high-multiple growth stocks hardest; the Nasdaq's 5.16% slide was the worst of the major indexes.", "vol": 3.25, "n1": -1.08, "n5": -4.6, "sec": -5.49, "src": ["CNBC"]},
  {"id": "META-2023-04-27", "ticker": "META", "company": "Meta Platforms, Inc.", "sector": "Communication Services", "type": "earnings", "date": "2023-04-27", "headline": "{Co} beats on sales and profit and ends a run of three straight revenue declines", "summary": "{Co} reported first-quarter revenue of $28.65 billion against about $27.65 billion expected, its first year-over-year increase after three straight declines, and EPS of $2.20 versus $2.03 expected. Its second-quarter revenue outlook of $29.5-$32 billion had a low end matching the roughly $29.5 billion consensus, and layoffs continue.", "exp": "EPS $2.03 · revenue $27.65B · Q2 revenue guide $29.5B", "prior1m": 1.65, "actual": 13.93, "sp500": 1.96, "explanation": "Meta jumped 13.93% (S&P 500 +1.96%) as the revenue and EPS beat, the return to growth and a second-quarter outlook at or above consensus suggested the ad slump was easing, while continued cost cuts supported margins. The stock gained about seven times as much as the index.", "vol": 3.64, "n1": 0.74, "n5": -2.11, "sec": 5.81, "src": ["CNBC"]},
  {"id": "META-2024-04-25", "ticker": "META", "company": "Meta Platforms, Inc.", "sector": "Communication Services", "type": "earnings", "date": "2024-04-25", "headline": "{Co} beats first-quarter estimates but guides revenue light and lifts AI spending", "summary": "{Co} reported first-quarter revenue of $36.46 billion (expected $36.16 billion) and EPS of $4.71 (expected $4.32). But its second-quarter revenue outlook of $36.5-$39 billion had a midpoint below the roughly $38.3 billion analysts expected, and it raised full-year capital spending to $35-$40 billion from $30-$37 billion for AI.", "exp": "EPS $4.32 · revenue $36.16B · Q2 revenue guide $38.3B", "prior1m": -3.16, "actual": -10.56, "sp500": -0.46, "explanation": "Meta fell 10.56% because soft second-quarter guidance and a bigger AI capex budget, with Zuckerberg saying investment would grow meaningfully before new AI products earn much revenue, outweighed the first-quarter beat. The S&P 500 slipped only 0.46% on a weak GDP report.", "vol": 3.14, "n1": 0.43, "n5": 0.07, "sec": -3.56, "src": ["CNBC"]},
  {"id": "META-2024-07-23", "ticker": "META", "company": "Meta Platforms, Inc.", "sector": "Communication Services", "type": "product", "date": "2024-07-23", "headline": "{Co} releases an open-source AI model it says is competitive with GPT-4o", "summary": "{Co} released Llama 3.1, including a 405-billion-parameter model it calls its largest and most capable openly available system, plus upgraded smaller versions with a 128K context window. {Co} says the flagship is competitive with leading closed models, and over 25 partners offered it from day one.", "prior1m": -1.49, "actual": 0.26, "sp500": -0.16, "explanation": "Meta was nearly flat (+0.26%, S&P 500 -0.16%) on below-average volume: an open-source model release brings no direct revenue and did not change near-term earnings expectations, so the shares barely reacted.", "vol": 2.31, "n1": -5.61, "n5": -5.22, "sec": -0.14},
  {"id": "META-2026-04-30", "ticker": "META", "company": "Meta Platforms, Inc.", "sector": "Communication Services", "type": "earnings", "date": "2026-04-30", "headline": "{Co} beats forecasts and lifts its spending outlook as user growth disappoints", "summary": "{Co} reported revenue of $56.31 billion and EPS of $7.31 excluding a tax benefit, both above forecasts, and guided next-quarter revenue of $58-61 billion versus about $59.5 billion expected. It raised full-year capital spending to $125-145 billion, and daily users of 3.56 billion trailed the 3.62 billion expected.", "exp": "EPS $6.79 · revenue $55.45B · Q2 revenue guide $59.5B · users 3.62B", "prior1m": 27.28, "actual": -8.55, "sp500": 1.02, "explanation": "Meta's beat was overshadowed by a higher full-year capex budget, an in-line revenue guide and a user count below Wall Street's number (which it blamed on Iran internet disruptions), so the stock fell 8.55% while the S&P 500 gained 1.02%.", "vol": 2.69, "n1": -0.52, "n5": 0.8, "sec": 1.06, "src": ["CNBC"]},
  {"id": "MSFT-2018-06-04", "ticker": "MSFT", "company": "Microsoft Corporation", "sector": "Technology", "type": "ma", "date": "2018-06-04", "headline": "{Co} agrees to buy code-hosting platform GitHub for $7.5 billion in stock", "summary": "{Co} will acquire the developer-collaboration site in a deal valued at $7.5 billion, paying entirely with its own shares. One of {co}'s executives is to become the site's chief executive. {Co} also plans an incremental buyback to offset the stock it issues.", "prior1m": 6.09, "actual": 0.87, "sp500": 0.45, "explanation": "Microsoft's all-stock $7.5B purchase was small for a company of its size, so it barely mattered: the stock rose 0.87% versus 0.45% for the S&P 500, extending a roughly 6% climb over the prior month and closing above $100 for a second straight session.", "vol": 1.79, "n1": 0.51, "n5": -0.61, "sec": 0.8, "src": ["CNBC"]},
  {"id": "MSFT-2019-10-28", "ticker": "MSFT", "company": "Microsoft Corporation", "sector": "Technology", "type": "other", "date": "2019-10-28", "headline": "Pentagon awards {co} a cloud deal worth up to $10 billion, topping favorite Amazon", "summary": "The Defense Department picked {co}'s Azure to run its long-contested JEDI cloud program, worth up to $10 billion over a decade. Amazon Web Services had been viewed as the front-runner, and the bidding had drawn protests, political controversy and lawsuits.", "prior1m": 0.98, "actual": 2.46, "sp500": 0.56, "explanation": "The award came after Friday's close, so Monday was the first full session to price it in: Microsoft rose 2.46% while the S&P 500 gained 0.56%. A prestigious win over front-runner Amazon, though $10B over ten years is small next to Microsoft's size.", "vol": 1.43, "n1": -0.94, "n5": 0.25, "sec": 1.27, "src": ["CNBC"]},
  {"id": "MSFT-2020-08-03", "ticker": "MSFT", "company": "Microsoft Corporation", "sector": "Technology", "type": "ma", "date": "2020-08-03", "headline": "{Co} confirms it is in talks to buy the U.S. operations of video app TikTok", "summary": "{Co} said it will keep negotiating with the app's Chinese owner to acquire its business in the U.S., Canada, Australia and New Zealand, aiming to settle within weeks. The statement followed a conversation between {co}'s chief executive and the U.S. president, who had been threatening to ban the app.", "prior1m": 0.74, "actual": 5.62, "sp500": 0.72, "explanation": "Microsoft jumped 5.62% (S&P 500 +0.72%) as investors welcomed the prospect of a big consumer-platform acquisition, which added roughly $95B to its market value, just days after President Trump said he was preparing to ban TikTok.", "vol": 1.7, "n1": -1.5, "n5": -3.83, "sec": 2.46},
  {"id": "MSFT-2021-04-12", "ticker": "MSFT", "company": "Microsoft Corporation", "sector": "Technology", "type": "ma", "date": "2021-04-12", "headline": "{Co} to buy speech-AI firm Nuance in an all-cash deal valued at $19.7 billion", "summary": "{Co} will pay $56 per share in cash for Nuance, a speech-recognition and healthcare AI company, a 23% premium to its prior close. It is {co}'s biggest acquisition since LinkedIn, and {co} expects it to be slightly dilutive to adjusted earnings in the first fiscal year and accretive in the next.", "prior1m": 9.44, "actual": 0.02, "sp500": -0.02, "explanation": "Microsoft was flat (+0.02%), in line with the S&P 500 (-0.02%). The all-cash price was only about 1% of its market value and guided as under 1% dilutive, so the target's shares carried the price move (Nuance rose about 16%), not the buyer's.", "vol": 1.54, "n1": 1.01, "n5": 1.11, "sec": -0.48, "src": ["CNBC"]},
  {"id": "MSFT-2022-04-27", "ticker": "MSFT", "company": "Microsoft Corporation", "sector": "Technology", "type": "earnings", "date": "2022-04-27", "headline": "{Co} edges past profit and revenue estimates, with Azure growth steady at 46%", "summary": "{Co} earned an adjusted $2.22 a share on $49.36 billion of revenue, slightly above the $2.19 and $49.05 billion analysts expected. Azure revenue grew 46%, the same pace as the prior quarter, while the midpoint of {co}'s revenue outlook sat just under Wall Street's forecast.", "exp": "EPS $2.19 · revenue $49.05B · next-qtr revenue guide $52.95B", "prior1m": -11.02, "actual": 4.81, "sp500": 0.21, "explanation": "Microsoft rose 4.81% (S&P 500 +0.21%) as a clean, modest beat and Azure growth of 46% (ahead of the ~45% expected) reassured investors after a 3.7% drop the day before and an 11% slide over the prior month; the guidance midpoint of $52.8B vs $52.95B barely mattered.", "vol": 2.15, "n1": 2.26, "n5": 2.39, "sec": 1.48, "src": ["CNBC"]},
  {"id": "MSFT-2023-11-20", "ticker": "MSFT", "company": "Microsoft Corporation", "sector": "Technology", "type": "other", "date": "2023-11-20", "headline": "{Co} hires ousted OpenAI chief Sam Altman to lead a new in-house AI team", "summary": "After OpenAI's board abruptly fired its CEO, {co}'s chief executive announced that Sam Altman and co-founder Greg Brockman would join {co} to lead a new advanced AI research group. {Co} has invested about $13 billion in OpenAI and said it remains committed to the partnership, while OpenAI named an interim chief.", "prior1m": 11.38, "actual": 2.05, "sp500": 0.74, "explanation": "The ouster threatened Microsoft's roughly $13B OpenAI bet and its AI roadmap, and the stock had looked set for a weak open. The overnight Altman hire reassured investors; Microsoft rose 2.05% versus the S&P 500's 0.74%.", "vol": 1.38, "n1": -1.16, "n5": 1.39, "sec": 1.45, "src": ["Fortune", "TechCrunch"]},
  {"id": "MSFT-2024-07-19", "ticker": "MSFT", "company": "Microsoft Corporation", "sector": "Technology", "type": "other", "date": "2024-07-19", "headline": "Faulty security-software update crashes millions of Windows PCs worldwide", "summary": "A faulty update to a third-party cybersecurity tool crashed roughly 8.5 million Windows computers, grounding flights and disrupting banks, hospitals and broadcasters. It was a software bug rather than a cyberattack, and the faulty code was not {co}'s own, though the affected operating system was.", "prior1m": -1.34, "actual": -0.74, "sp500": -0.71, "explanation": "Windows machines crashed and Microsoft fell about 2% premarket, but the faulty code was CrowdStrike's, so the damage landed on CrowdStrike (about -11%). Microsoft closed -0.74%, in line with the S&P 500's -0.71%.", "vol": 1.24, "n1": 1.33, "n5": -2.71, "sec": -1.56, "src": ["CNBC"]},
  {"id": "MSFT-2025-04-09", "ticker": "MSFT", "company": "Microsoft Corporation", "sector": "Technology", "type": "macro", "date": "2025-04-09", "headline": "Most new tariffs paused for 90 days, while duties on China rise to 125%", "summary": "The White House suspended its higher 'reciprocal' tariffs on most trading partners for 90 days after days of escalating trade tensions, while keeping a 10% baseline tariff on nearly all imports. China was the exception, with duties on its goods raised to 125%. {Co} is a global cloud and software company.", "prior1m": -9.85, "actual": 10.13, "sp500": 9.52, "explanation": "The pause set off the S&P 500's best day since 2008 (+9.52%; Nasdaq +12.2%). Microsoft, down about 10% over the prior month on trade fears, rebounded 10.13% with the market, slightly outpacing it.", "vol": 1.66, "n1": -2.34, "n5": -4.83, "sec": 13.43},
  {"id": "MSFT-2026-01-29", "ticker": "MSFT", "company": "Microsoft Corporation", "sector": "Technology", "type": "earnings", "date": "2026-01-29", "headline": "{Co} beats revenue and profit estimates as AI capital spending rises 66%", "summary": "{Co}'s latest quarter brought revenue of $81.3 billion and adjusted EPS of $4.14, both ahead of analyst estimates. But Azure growth of 39% was just under the 39.4% consensus, capital spending hit $37.5 billion, and about 45% of the $625 billion contracted backlog is tied to OpenAI.", "exp": "EPS $3.97 · revenue $80.27B · Azure growth 39.4% · capex $34.3B", "prior1m": -1.25, "actual": -9.99, "sp500": -0.13, "explanation": "Despite the beats, Azure growth (39%) edged below the 39.4% consensus, capex rose 66% to $37.5B, and about 45% of the $625B backlog depended on OpenAI. Microsoft fell 9.99%, its worst day since 2020 (about $357B lost), as the S&P 500 slipped just 0.13%.", "vol": 1.37, "n1": -0.74, "n5": -9.19, "sec": -1.58, "src": ["CNBC"]},
  {"id": "MSFT-2026-04-27", "ticker": "MSFT", "company": "Microsoft Corporation", "sector": "Technology", "type": "other", "date": "2026-04-27", "headline": "{Co} and OpenAI rework partnership: capped revenue share, non-exclusive license", "summary": "{Co} and OpenAI announced a revised agreement: OpenAI's payments to {co} continue at the same 20% rate but now carry a total cap, and {co} stops paying a revenue share to OpenAI on OpenAI models sold through Azure. {Co}'s license to OpenAI's models is no longer exclusive, so OpenAI can sell on rival clouds.", "prior1m": 13.92, "actual": 0.05, "sp500": 0.12, "explanation": "Microsoft was flat (+0.05%, S&P 500 +0.12%): although exclusivity ended, it kept its model license through 2032, Azure-first status and a revenue share, and investors were looking ahead to earnings due two days later after a ~14% run in the prior month.", "vol": 2.22, "n1": 1.04, "n5": -2.64, "sec": 0.22, "src": ["CNBC"]},
  {"id": "NFLX-2018-04-17", "ticker": "NFLX", "company": "Netflix, Inc.", "sector": "Communication Services", "type": "earnings", "date": "2018-04-17", "headline": "{Co} adds far more members than forecast and guides profit well above estimates", "summary": "{Co} reported earnings in line with forecasts and revenue slightly above them, but signed up about 7.4 million streaming members versus roughly 6.5 million expected. It also guided next-quarter earnings per share to 79 cents, well above the 65 cents analysts had pencilled in.", "exp": "EPS $0.64 · revenue $3.69B · net adds 6.5M · Q2 EPS $0.65", "prior1m": -3.35, "actual": 9.19, "sp500": 1.07, "explanation": "Netflix's 7.41M net adds beat the ~6.5M estimate and its Q2 EPS guide of 79 cents far exceeded the 65-cent consensus. Results came after Monday's close, so Tuesday took the move: the stock rose 9.19% against the S&P 500's 1.07%.", "vol": 3.04, "n1": -0.46, "n5": -8.64, "src": ["CNBC"], "sec": null},
  {"id": "NFLX-2019-04-12", "ticker": "NFLX", "company": "Netflix, Inc.", "sector": "Communication Services", "type": "product", "date": "2019-04-12", "headline": "Disney sets a $6.99 price for a rival streaming service", "summary": "Disney detailed its upcoming Disney+ service at an investor presentation, pricing it at $6.99 a month, about $2 below {co}'s basic plan, with a U.S. debut set within months. It promised exclusive series from Marvel and Star Wars to draw subscribers.", "prior1m": 2.45, "actual": -4.49, "sp500": 0.66, "explanation": "Disney unveiled its price and launch date at a Thursday investor event, showing a service well below Netflix's $12.99 standard plan and reviving fears of tougher competition. Netflix fell 4.49% on Friday while Disney jumped 11.5% and the S&P 500 gained 0.66%.", "vol": 2.06, "n1": -0.65, "n5": 7.46, "sec": 0.86, "src": ["CNBC"]},
  {"id": "NFLX-2019-07-18", "ticker": "NFLX", "company": "Netflix, Inc.", "sector": "Communication Services", "type": "earnings", "date": "2019-07-18", "headline": "{Co} loses U.S. subscribers and adds far fewer members worldwide than it guided", "summary": "{Co} posted earnings of 60 cents a share, above the 56 cents expected, on revenue roughly in line with forecasts. But {co} lost about 126,000 U.S. subscribers versus an expected gain and added 2.7 million worldwide against its own 5 million target, blaming price hikes and a lighter content slate.", "exp": "EPS $0.56 · revenue $4.93B · U.S. paid net adds +352K", "prior1m": 3.37, "actual": -10.27, "sp500": 0.36, "explanation": "Netflix's global sign-ups came in at barely half its own guidance and its U.S. base shrank, overshadowing a small EPS beat. The stock fell 10.27% while the S&P 500 rose 0.36%, so the drop was entirely stock-specific; volume ran about 5.6x normal.", "vol": 1.79, "n1": -3.11, "n5": 0.38, "sec": -0.81, "src": ["CNBC"]},
  {"id": "NFLX-2020-08-26", "ticker": "NFLX", "company": "Netflix, Inc.", "sector": "Communication Services", "type": "other", "date": "2020-08-26", "headline": "Broker survey: 41% of respondents plan to keep {co} after stay-at-home rules ease", "summary": "A Wall Street broker surveyed about 1,000 consumers and found 41% intended to keep {co} once stay-at-home restrictions ease, well ahead of Amazon's Prime Video at 28%. The results eased worries that members who signed up during lockdowns would cancel soon after.", "prior1m": 2.11, "actual": 11.61, "sp500": 1.02, "explanation": "Piper Sandler's survey (41% intend to keep Netflix vs 28% for Prime Video) calmed fears of post-lockdown churn and lifted the stock to within cents of its record close. Tech was strong (S&P 500 +1.02%), but Netflix's 11.61% gain was roughly eleven times the market's.", "vol": 2.44, "n1": -3.88, "n5": 0.97, "sec": 3.42},
  {"id": "NFLX-2021-04-21", "ticker": "NFLX", "company": "Netflix, Inc.", "sector": "Communication Services", "type": "earnings", "date": "2021-04-21", "headline": "{Co} misses on new members and guides to far fewer in the next quarter", "summary": "{Co} beat Wall Street's profit and revenue targets but added about 4 million paid members, well short of the roughly 6.2 million analysts expected. It guided to only about 1 million additions next quarter, citing a thin content slate after pandemic production delays.", "exp": "EPS $2.97 · revenue $7.13B · paid net adds 6.2M", "prior1m": 7.3, "actual": -7.4, "sp500": 0.93, "explanation": "Netflix's 3.98M paid adds badly missed the 6.2M estimate and a ~1M guide for next quarter overshadowed its EPS beat ($3.75 vs $2.97), stoking fears that pandemic-driven growth had been pulled forward. It fell 7.40% as the S&P 500 rose 0.93%.", "vol": 2.94, "n1": -0.02, "n5": -0.47, "sec": 0.17, "src": ["CNBC"]},
  {"id": "NFLX-2022-10-19", "ticker": "NFLX", "company": "Netflix, Inc.", "sector": "Communication Services", "type": "earnings", "date": "2022-10-19", "headline": "{Co} beats profit forecasts and adds more than double the subscribers expected", "summary": "{Co} earned $3.10 a share against $2.13 expected, on $7.93 billion of revenue slightly above forecasts. It added 2.41 million paid members versus roughly 1.1 million expected. Management also said a cheaper ad-supported plan launches in 12 countries next month and that a crackdown on password sharing is coming.", "exp": "EPS $2.13 · revenue $7.84B · paid net adds 1.09M", "prior1m": 0.3, "actual": 13.09, "sp500": -0.67, "explanation": "Netflix's 2.41 million net adds far exceeded the roughly 1.1 million expected and the EPS beat was large, easing worries about slowing subscriber growth, with a new ad tier and password-sharing crackdown on the way. It rose 13.09% even as the S&P 500 fell 0.67%.", "vol": 3.28, "n1": -1.55, "n5": 9.63, "sec": 0.08, "src": ["CNBC"]},
  {"id": "NFLX-2023-05-18", "ticker": "NFLX", "company": "Netflix, Inc.", "sector": "Communication Services", "type": "product", "date": "2023-05-18", "headline": "{Co} says its cheaper ad-supported plan has nearly 5 million monthly users", "summary": "At its first-ever presentation to advertisers, {co} said its ad-supported plan, launched about six months earlier, has nearly 5 million monthly active users, more than double its early-year base. About a quarter of new sign-ups where it is sold pick it. {Co} did not disclose paying subscribers or ad revenue.", "prior1m": 2.18, "actual": 9.22, "sp500": 0.94, "explanation": "The ad tier had launched to a lackluster reception, so the first usage figures, nearly 5 million monthly users and about a quarter of new sign-ups, eased doubts about growth. The news came after the May 17 close; Netflix rose 9.22% versus 0.94% for the S&P 500.", "vol": 2.19, "n1": -1.6, "n5": -3.31, "sec": 1.8, "src": ["CNBC", "TechCrunch"]},
  {"id": "NFLX-2025-09-29", "ticker": "NFLX", "company": "Netflix, Inc.", "sector": "Communication Services", "type": "macro", "date": "2025-09-29", "headline": "Trump announces a 100% tariff on all foreign-made movies, with no details given", "summary": "The U.S. president said on social media that every movie made outside the country would face a 100% tariff, repeating a threat first floated months earlier. No legal authority or timeline was given, and studio executives say films now spread production, financing and post-production across countries. {Co} did not immediately comment.", "prior1m": -1.26, "actual": -0.35, "sp500": 0.26, "explanation": "The post gave no implementation details and echoed an earlier May 2025 threat that also lacked specifics, so investors largely shrugged it off. Netflix dipped about 1.5% early but closed only 0.35% lower, slightly behind the S&P 500's 0.26% gain.", "vol": 1.62, "n1": -0.62, "n5": -3.57, "sec": 0.32},
  {"id": "NFLX-2025-12-05", "ticker": "NFLX", "company": "Netflix, Inc.", "sector": "Communication Services", "type": "ma", "date": "2025-12-05", "headline": "{Co} agrees to buy a major studio and streaming rival in an $83 billion deal", "summary": "{Co} will acquire Warner Bros.' film and TV studios and HBO Max once the seller spins off its cable networks, paying $27.75 per share: $23.25 in cash plus $4.50 in {co}'s stock. That values the target at about $72 billion in equity and $83 billion including debt, with closing expected in 12 to 18 months.", "prior1m": -5.56, "actual": -2.89, "sp500": 0.19, "explanation": "Netflix was committing roughly $83 billion including debt, an analyst called the deal expensive and a senior Trump administration official voiced heavy skepticism, so the stock sold off. It fell 2.89% on volume about 3.6x normal while the S&P 500 gained 0.19%.", "vol": 2.16, "n1": -3.44, "n5": -5.04, "sec": 1.16, "src": ["CNBC", "Fortune"]},
  {"id": "NFLX-2026-02-27", "ticker": "NFLX", "company": "Netflix, Inc.", "sector": "Communication Services", "type": "ma", "date": "2026-02-27", "headline": "{Co} declines to raise its bid for a rival studio after a higher offer emerges", "summary": "The target's board ruled a rival's $31-a-share all-cash proposal superior to {co}'s $27.75 deal, and {co} said matching it would no longer be financially attractive. {Co} also said it will resume share buybacks and plans to spend about $20 billion on content, while the rival agreed to cover the $2.8 billion termination fee.", "prior1m": -1.3, "actual": 13.77, "sp500": -0.43, "explanation": "Investors had been wary of the deal's price and regulatory risk, which had weighed on the stock since the announcement. Walking away, with Paramount covering the $2.8 billion break fee and buybacks resuming, was welcomed: Netflix rose 13.77% as the S&P 500 fell 0.43%.", "vol": 1.95, "n1": 0.88, "n5": 2.89, "sec": 1.14, "src": ["CNBC"]},
  {"id": "NVDA-2018-08-17", "ticker": "NVDA", "company": "NVIDIA Corporation", "sector": "Technology", "type": "earnings", "date": "2018-08-17", "headline": "{Co} edges past revenue forecasts but guides next-quarter sales below estimates", "summary": "{Co} reported quarterly revenue of $3.12 billion, up 40% from a year earlier and just above the $3.10 billion analysts expected. Its forecast for next-quarter sales of $3.25 billion, plus or minus 2%, came in below the roughly $3.34 billion expected, and {co} said that outlook includes no revenue from crypto-mining products.", "exp": "EPS $1.66 · revenue $3.10B · next-qtr revenue guide $3.34B", "prior1m": 3.72, "actual": -4.9, "sp500": 0.33, "explanation": "Nvidia's $3.25B revenue guide fell short of the roughly $3.34B consensus, overshadowing a small beat ($3.12B vs $3.10B), so the stock fell 4.90% while the S&P 500 gained 0.33%.", "vol": 1.51, "n1": 1.23, "n5": 11.19, "sec": 0.15, "src": ["CNBC"]},
  {"id": "NVDA-2019-01-28", "ticker": "NVDA", "company": "NVIDIA Corporation", "sector": "Technology", "type": "other", "date": "2019-01-28", "headline": "{Co} pre-announces a quarterly revenue shortfall of roughly $500 million", "summary": "{Co} cut its revenue outlook for the just-ended quarter to about $2.2 billion from the $2.7 billion it had guided. It blamed weaker gaming demand, especially in China, slow sales of its newest high-end graphics cards, and data center deals that failed to close in time, and flagged about $120 million of charges for excess components.", "prior1m": 26.02, "actual": -13.82, "sp500": -0.78, "explanation": "Nvidia's surprise guidance cut (about $2.2B vs $2.7B) pointed to China weakness, soft Turing GPU sales and slipped data center deals, so the stock fell 13.82% while the S&P 500 lost only 0.78%. It followed a 26% run-up in the prior month.", "vol": 4.78, "n1": -4.64, "n5": 8.09, "sec": -1.33, "src": ["CNBC", "Fortune"]},
  {"id": "NVDA-2020-08-20", "ticker": "NVDA", "company": "NVIDIA Corporation", "sector": "Technology", "type": "earnings", "date": "2020-08-20", "headline": "{Co} beats sales and profit forecasts and guides next quarter far above estimates", "summary": "{Co} reported quarterly revenue of $3.87 billion, up 50% from a year earlier and above the $3.65 billion expected, with data center sales up 167%. It guided next-quarter sales to $4.40 billion versus about $3.97 billion expected, but projected operating expenses of $1.54 billion, well above the roughly $1.10 billion expected.", "exp": "EPS $1.97 · revenue $3.65B · next-qtr revenue guide $3.97B", "prior1m": 18.99, "actual": 0.02, "sp500": 0.32, "explanation": "A clear beat and a $4.40B guide (vs about $3.97B) were already largely priced in after a 19% run in the prior month, and the much higher operating-expense outlook ($1.54B vs about $1.10B expected) offset them, so Nvidia closed flat (+0.02%) versus +0.32% for the S&P 500.", "vol": 2.4, "n1": 4.47, "n5": 4.01, "sec": 1.33, "src": ["CNBC"]},
  {"id": "NVDA-2020-09-14", "ticker": "NVDA", "company": "NVIDIA Corporation", "sector": "Technology", "type": "ma", "date": "2020-09-14", "headline": "{Co} agrees to buy chip-design firm Arm from SoftBank for $40 billion", "summary": "{Co} agreed to buy UK-based chip designer Arm from SoftBank in a deal valued at up to $40 billion: $21.5 billion in {co}'s own stock, $12 billion in cash, as much as $5 billion more if Arm hits performance targets, and about $1.5 billion in employee equity. Arm's designs run most smartphones, and the deal needs approval in the UK, US, EU and China.", "prior1m": 12.12, "actual": 5.82, "sp500": 1.27, "explanation": "Nvidia's $40B deal for Arm, announced over the weekend, would pair Arm's chip ecosystem with Nvidia's AI platform despite an expected 18-month regulatory review. The stock rose 5.82% versus 1.27% for the S&P 500, so most of the move was company-specific.", "vol": 2.81, "n1": 0.92, "n5": -2.76, "sec": 2.1, "src": ["CNBC"]},
  {"id": "NVDA-2021-11-18", "ticker": "NVDA", "company": "NVIDIA Corporation", "sector": "Technology", "type": "earnings", "date": "2021-11-18", "headline": "{Co} beats forecasts and guides next-quarter sales well above Wall Street's estimate", "summary": "{Co} reported quarterly revenue of $7.10 billion, up 50% from a year earlier and above the $6.82 billion expected, with record sales in both data center and gaming. It guided next-quarter revenue to $7.4 billion, well above the roughly $6.86 billion analysts had forecast.", "exp": "EPS $1.11 · revenue $6.82B · next-qtr revenue guide $6.86B", "prior1m": 33.84, "actual": 8.25, "sp500": 0.34, "explanation": "The beat and a $7.4B guide (vs about $6.86B expected) drove Nvidia up 8.25%, well ahead of the S&P 500's 0.34%, even after a 34% gain in the prior month.", "vol": 2.69, "n1": 4.14, "n5": -0.54, "sec": 1.0, "src": ["CNBC"]},
  {"id": "NVDA-2022-09-13", "ticker": "NVDA", "company": "NVIDIA Corporation", "sector": "Technology", "type": "macro", "date": "2022-09-13", "headline": "Inflation report shows core prices rising much faster than economists expected", "summary": "The consumer price report showed inflation at 8.3% year over year, above the 8.1% forecast, while core prices rose 0.6% on the month, double the 0.3% expected. Shelter costs posted their biggest monthly gain since 1991. {Co} is a high-multiple growth stock that is sensitive to interest rates.", "exp": "CPI 8.1% y/y · core 6.1% y/y · core +0.3% m/m", "prior1m": -22.47, "actual": -9.47, "sp500": -4.32, "explanation": "A hot August CPI (core +0.6% vs 0.3% expected) lifted the odds of a full-point Fed hike from 0% to 33%, and the Nasdaq fell 5.2%. Nvidia dropped 9.47% versus 4.32% for the S&P 500, over twice the market, as rate-sensitive growth stocks were hit hardest.", "vol": 3.64, "n1": -0.02, "n5": 0.34, "sec": -5.31, "src": ["CNBC", "BLS"]},
  {"id": "NVDA-2023-08-24", "ticker": "NVDA", "company": "NVIDIA Corporation", "sector": "Technology", "type": "earnings", "date": "2023-08-24", "headline": "{Co} posts record sales and guides well above Wall Street's forecasts", "summary": "{Co} reported quarterly revenue of $13.5 billion, more than double a year earlier and well above the roughly $11.2 billion expected, on demand for AI data center chips. It guided next-quarter sales to about $16 billion versus roughly $12.6 billion expected and announced a $25 billion share buyback.", "exp": "EPS $2.09 · revenue $11.22B · next-qtr revenue guide $12.61B", "prior1m": 6.34, "actual": 0.1, "sp500": -1.35, "explanation": "Nvidia's blowout beat and $16B guide (vs about $12.6B expected) sent the stock up as much as 8% early, but it gave it all back and closed +0.10% while the S&P 500 fell 1.35%. The shares had already run up into the report, so the good news was largely priced in.", "vol": 4.08, "n1": -2.43, "n5": 4.65, "sec": -2.3, "src": ["CNBC"]},
  {"id": "NVDA-2024-03-19", "ticker": "NVDA", "company": "NVIDIA Corporation", "sector": "Technology", "type": "product", "date": "2024-03-19", "headline": "{Co} unveils Blackwell, its next-generation AI chip platform", "summary": "At its annual developer conference, {co} introduced Blackwell, a new GPU architecture it says runs giant AI models at up to 25 times lower cost and energy use than the current Hopper generation. The first products ship later this year, and its CEO estimated each chip would cost roughly $30,000 to $40,000.", "prior1m": 21.82, "actual": 1.07, "sp500": 0.56, "explanation": "Blackwell was unveiled after Monday's close, so this was its first trading session. With the stock up 22% in the prior month, expectations were high; it dipped about 2% early, then closed up 1.07% on Huang's analyst-meeting remarks, ahead of the S&P 500's 0.56%.", "vol": 3.15, "n1": 1.09, "n5": 3.54, "sec": 0.52, "src": ["CNBC"]},
  {"id": "NVDA-2025-07-15", "ticker": "NVDA", "company": "NVIDIA Corporation", "sector": "Technology", "type": "other", "date": "2025-07-15", "headline": "{Co} says it expects to resume H20 AI chip sales to China", "summary": "{Co} said the US government had assured it that licenses would be granted to ship its H20 AI chip to Chinese customers again, and that it hoped to start deliveries soon. Sales had effectively halted after Washington imposed a license requirement, and {co}'s chief executive had recently met the US president.", "prior1m": 15.57, "actual": 4.04, "sp500": -0.4, "explanation": "Nvidia's overnight announcement that H20 licenses would be granted reopened a key China market, so shares rose 4.04% even as the S&P 500 slipped 0.40% from a record high on a day of in-line inflation data; AMD, which also sells to China, gained about 6%.", "vol": 2.31, "n1": 0.39, "n5": -2.15, "sec": 0.89, "src": ["CNBC", "Motley Fool"]},
  {"id": "NVDA-2026-08-27", "ticker": "NVDA", "company": "NVIDIA Corporation", "sector": "Technology", "type": "earnings", "date": "2026-08-27", "headline": "{Co} beats forecasts, guides above estimates and projects 70% growth next fiscal year", "summary": "{Co} reported quarterly revenue of $96.2 billion, up about 106% from a year earlier and ahead of the roughly $92.2 billion expected, with data center sales of $89 billion. It guided next quarter to $108 billion versus about $104.2 billion expected, and its CFO projected roughly 70% growth for the following fiscal year versus 44% expected.", "exp": "EPS $2.10 · revenue $92.17B · next-qtr revenue guide $104.2B · next-FY revenue growth 44%", "prior1m": 1.36, "actual": 8.74, "sp500": 0.72, "explanation": "Nvidia's beat-and-raise plus a roughly 70% fiscal 2028 growth outlook (vs 44% expected) lifted the stock 8.74% while the S&P 500 gained 0.72%. Shares were up only about 13% for the year going in.", "vol": 2.52, "n1": -4.57, "n5": 0.21, "sec": 3.16, "src": ["CNBC", "Motley Fool"]},
  {"id": "PFE-2020-12-02", "ticker": "PFE", "company": "Pfizer Inc.", "sector": "Healthcare", "type": "other", "date": "2020-12-02", "headline": "UK regulator becomes first in the world to clear {co}'s COVID-19 vaccine", "summary": "Britain's medicines regulator granted temporary emergency authorization to the mRNA COVID-19 vaccine {co} developed with BioNTech, the first such authorization anywhere following a full late-stage trial. The trial showed about 95% efficacy, and the UK had ordered 40 million doses. First doses were due to arrive within days.", "prior1m": 17.07, "actual": 3.53, "sp500": 0.18, "explanation": "Pfizer rose 3.5% (S&P 500 +0.2%) as the UK's clearance, the first anywhere for its vaccine, boosted confidence in coming US and European decisions. The stock had already rallied about 17% in the prior month on vaccine optimism, so part of the news was likely priced in.", "vol": 1.87, "n1": -1.74, "n5": 2.57, "sec": 0.75, "src": ["CNBC"]},
  {"id": "PFE-2021-08-23", "ticker": "PFE", "company": "Pfizer Inc.", "sector": "Healthcare", "type": "fda", "date": "2021-08-23", "headline": "FDA grants full approval to {co}'s COVID-19 vaccine for people 16 and older", "summary": "The FDA moved the mRNA COVID-19 vaccine {co} makes with BioNTech from emergency use to full licensure for people 16 and older, the first COVID-19 vaccine to earn that status in the US. Emergency use continues for ages 12 to 15 and for some third doses. The label adds a warning on rare heart inflammation.", "prior1m": 18.68, "actual": 2.48, "sp500": 0.85, "explanation": "Pfizer gained 2.5% against a 0.9% rise in the S&P 500 as the first full approval of a COVID-19 vaccine strengthened its long-term US position and the case for vaccine requirements. The pop faded, with shares down 3.1% the next session.", "vol": 1.5, "n1": -3.1, "n5": -6.35, "sec": 0.04, "src": ["FDA"]},
  {"id": "PFE-2021-09-01", "ticker": "PFE", "company": "Pfizer Inc.", "sector": "Healthcare", "type": "fda", "date": "2021-09-01", "headline": "FDA orders stronger safety warnings and narrower use for {co}'s Xeljanz", "summary": "The FDA required expanded boxed warnings on Xeljanz, {co}'s arthritis drug, and two rival JAK inhibitors, citing more serious heart events, cancer, blood clots and deaths in a large safety trial. Use was limited to patients who failed or cannot take TNF blockers. The trial's findings had been reported months earlier.", "prior1m": 7.62, "actual": -0.07, "sp500": 0.03, "explanation": "Pfizer finished flat (-0.07%, S&P 500 +0.03%) even though the FDA action landed mid-session. The trial results were public and flagged in a February FDA alert, so the tougher label added little new, and Xeljanz is a small slice of Pfizer's sales (about $2.5 billion in 2021).", "vol": 1.61, "n1": 1.74, "n5": -0.02, "sec": 0.03, "src": ["FDA"]},
  {"id": "PFE-2023-03-13", "ticker": "PFE", "company": "Pfizer Inc.", "sector": "Healthcare", "type": "ma", "date": "2023-03-13", "headline": "{Co} agrees to buy a cancer-drug specialist for $43 billion, mostly with new debt", "summary": "{Co} will pay $229 per share in cash for an oncology biotech known for antibody-drug conjugates, a 33% premium to its prior close and about $43 billion in total. The purchase would be financed largely with $31 billion of new long-term debt.", "prior1m": -10.23, "actual": 1.19, "sp500": -0.15, "explanation": "The takeover had been rumored beforehand and was largely debt-funded, so investors saw no clear win or loss for Pfizer itself: the stock finished up 1.19% versus the S&P 500's 0.15% decline, after sliding about 10% over the prior month.", "vol": 1.45, "n1": 0.1, "n5": 2.38, "sec": 0.93},
  {"id": "PFE-2023-06-01", "ticker": "PFE", "company": "Pfizer Inc.", "sector": "Healthcare", "type": "fda", "date": "2023-06-01", "headline": "FDA approves {co}'s RSV vaccine for adults 60 and older", "summary": "The FDA approved {co}'s RSV vaccine Abrysvo for people 60 and older, the second such shot for older adults after a rival from GSK. An advisory panel had backed it by a narrow 7-4 margin amid questions about rare Guillain-Barre cases in the trials. The FDA added no explicit warning on that condition.", "prior1m": -2.24, "actual": 0.0, "sp500": 0.99, "explanation": "Pfizer closed unchanged (0.00%) while the S&P 500 gained 1.0% on debt-ceiling optimism. The approval came after the May 31 close, but it was largely anticipated after the panel vote and GSK's earlier approval, and an early pre-market gain faded.", "vol": 1.3, "n1": 0.89, "n5": 2.81, "sec": 0.66},
  {"id": "PFE-2023-10-31", "ticker": "PFE", "company": "Pfizer Inc.", "sector": "Healthcare", "type": "earnings", "date": "2023-10-31", "headline": "{Co} reports narrower loss than forecast, light sales, and holds its annual outlook", "summary": "{Co}'s adjusted loss per share was smaller than analysts predicted, while revenue landed slightly under forecasts. {Co} reiterated its full-year outlook and highlighted a cost-cutting program aimed at $3.5 billion of savings.", "exp": "EPS -$0.34 · revenue $13.34B", "prior1m": -7.9, "actual": 0.03, "sp500": 0.65, "explanation": "The results were mixed (a smaller loss than expected, slightly light revenue, unchanged guidance) and the cost program was already known, so Pfizer finished flat (+0.03%) after a roughly 8% slide in the prior month, while the S&P 500 gained 0.65%.", "vol": 1.45, "n1": -0.16, "n5": 2.26, "sec": 0.57, "src": ["CNBC"]},
  {"id": "PFE-2023-12-13", "ticker": "PFE", "company": "Pfizer Inc.", "sector": "Healthcare", "type": "other", "date": "2023-12-13", "headline": "{Co}'s annual outlook comes in well below analyst forecasts as COVID sales fade", "summary": "{Co} projected annual revenue of $58.5-61.5 billion and adjusted earnings of $2.05-$2.25 a share, against analyst expectations of about $63.2 billion and $3.16. It expects only around $8 billion from COVID vaccine and treatment sales, versus roughly $13.8 billion forecast, and raised its cost-cutting target to $4 billion.", "exp": "Next-year revenue $63.17B · adj. EPS $3.16 · COVID sales $13.8B", "prior1m": -3.05, "actual": -6.72, "sp500": 1.37, "explanation": "Pfizer fell 6.72%, touching a 10-year low intraday, because its profit guidance was roughly $1 per share under consensus on collapsing COVID demand. It dropped even as the S&P 500 gained 1.37%.", "vol": 1.65, "n1": -1.99, "n5": 3.64, "sec": 1.84, "src": ["CNBC"]},
  {"id": "PFE-2024-12-17", "ticker": "PFE", "company": "Pfizer Inc.", "sector": "Healthcare", "type": "other", "date": "2024-12-17", "headline": "{Co} issues next-year targets that bracket analyst forecasts", "summary": "{Co} guided to adjusted EPS of $2.80 to $3.00 and revenue of $61 billion to $64 billion for the coming year. The EPS midpoint sat just above the consensus of $2.88, while the revenue midpoint was a bit below the $63.26 billion estimate.", "exp": "Next-year EPS $2.88 · revenue $63.26B", "prior1m": 1.81, "actual": 4.67, "sp500": -0.39, "explanation": "The outlook was essentially in line with expectations, removing an overhang for the stock; relief lifted Pfizer 4.67% on a day the S&P 500 slipped 0.39%.", "vol": 1.42, "n1": -2.04, "n5": 1.17, "sec": -0.07, "src": ["CNBC"]},
  {"id": "PFE-2025-08-05", "ticker": "PFE", "company": "Pfizer Inc.", "sector": "Healthcare", "type": "earnings", "date": "2025-08-05", "headline": "{Co} beats profit and sales forecasts widely and raises its earnings outlook", "summary": "{Co} posted adjusted EPS of 78 cents on $14.65 billion of revenue, far above forecasts of 58 cents and $13.56 billion. It lifted its full-year EPS range to $2.90 to $3.10 even after absorbing a 20-cent charge from a China licensing deal, and held its revenue guide.", "exp": "EPS $0.58 · revenue $13.56B", "prior1m": -7.29, "actual": 5.18, "sp500": -0.49, "explanation": "A wide beat on both lines plus a raised EPS range, after the stock had slid about 7% in the prior month, drew buyers: Pfizer rose 5.18% on a day the S&P 500 fell 0.49%.", "vol": 1.62, "n1": -3.31, "n5": -0.4, "sec": -0.38, "src": ["CNBC"]},
  {"id": "PFE-2025-09-30", "ticker": "PFE", "company": "Pfizer Inc.", "sector": "Healthcare", "type": "other", "date": "2025-09-30", "headline": "{Co} strikes drug-pricing deal with the White House in exchange for tariff relief", "summary": "{Co} agreed to sell its existing medicines to Medicaid at the lowest prices paid in other developed countries, offer discounted direct-to-consumer sales through a government-run website, and invest $70 billion in US manufacturing and research. In return it receives a three-year grace period from planned pharmaceutical tariffs.", "prior1m": -3.68, "actual": 6.83, "sp500": 0.41, "explanation": "Pfizer closed up 6.83% (S&P 500 +0.41%) because the deal lifted the threat of the 100% tariff on branded drug imports planned for October 1, trading three years of tariff relief for pricing concessions and a pledge to invest in US manufacturing.", "vol": 1.56, "n1": 6.79, "n5": 3.1, "sec": 2.41, "src": ["CNBC"]},
  {"id": "SBUX-2018-06-20", "ticker": "SBUX", "company": "Starbucks Corporation", "sector": "Consumer Discretionary", "type": "other", "date": "2018-06-20", "headline": "{Co} cuts quarterly sales outlook and plans to close about 150 U.S. stores", "summary": "{Co} said it now expects global same-store sales to grow only 1% this quarter, versus about 3% previously forecast. It will also close roughly 150 underperforming company-run stores, cut licensed openings by about 100, and lift its shareholder-return target to $25 billion while raising its dividend 20%.", "prior1m": 0.47, "actual": -9.07, "sp500": 0.17, "explanation": "The weaker comp-sales outlook and a much larger round of store closures overshadowed the bigger buyback and 20% dividend increase. Morgan Stanley and Telsey downgraded the stock, which fell 9.07% while the S&P 500 rose 0.17%. The plan came out after the prior close.", "vol": 1.28, "n1": -3.06, "n5": -4.56, "sec": 0.47, "src": ["CNBC"]},
  {"id": "SBUX-2019-07-26", "ticker": "SBUX", "company": "Starbucks Corporation", "sector": "Consumer Discretionary", "type": "earnings", "date": "2019-07-26", "headline": "{Co} beats estimates across the board and raises its full-year outlook", "summary": "{Co} earned $0.78 per share excluding items versus $0.72 expected, on revenue of $6.82 billion versus $6.67 billion forecast. U.S. same-store sales grew 7%, well above the 4.4% analysts expected, and {co} raised its annual profit and revenue guidance.", "exp": "EPS $0.72 · revenue $6.67B · U.S. comps +4.4%", "prior1m": 7.99, "actual": 8.94, "sp500": 0.74, "explanation": "A clean beat on EPS, revenue and U.S. comps (7%, with traffic up 3%, plus 6% comp growth in China) and a raised annual outlook sent Starbucks to a 52-week high. The S&P 500 gained 0.74%, so most of the move was company-specific.", "vol": 1.02, "n1": -1.1, "n5": -3.63, "sec": 0.46, "src": ["CNBC"]},
  {"id": "SBUX-2019-10-31", "ticker": "SBUX", "company": "Starbucks Corporation", "sector": "Consumer Discretionary", "type": "earnings", "date": "2019-10-31", "headline": "{Co} tops sales forecasts but guides profit for the coming year below consensus", "summary": "{Co} reported adjusted earnings of $0.70 per share, in line with forecasts, on revenue of $6.75 billion versus $6.68 billion expected, and global same-store sales growth of 5% versus 4% expected. Its profit forecast for the coming year, $3.00 to $3.05 per share, came in below the $3.08 analysts were modeling.", "exp": "EPS $0.70 · revenue $6.68B · comps +4% · next-yr EPS $3.08", "prior1m": -4.78, "actual": 0.44, "sp500": -0.3, "explanation": "Shares rose more than 2% after hours on the sales beat, but the below-consensus profit outlook ($3.00-$3.05 vs. $3.08 expected) appeared to cap the enthusiasm. Starbucks finished up only slightly while the S&P 500 slipped 0.30%.", "vol": 1.19, "n1": -1.6, "n5": -3.09, "sec": -0.53, "src": ["CNBC"]},
  {"id": "SBUX-2021-10-29", "ticker": "SBUX", "company": "Starbucks Corporation", "sector": "Consumer Discretionary", "type": "earnings", "date": "2021-10-29", "headline": "{Co} misses on sales and forecasts slower profit growth as wages rise", "summary": "{Co}'s adjusted earnings of $1.00 per share edged past estimates, but revenue of $8.1 billion and global same-store sales growth of 17% fell short as Covid hurt its China business. It guided adjusted profit growth of at least 10% for the coming year, below the roughly 15% analysts expected, citing higher wage investment.", "exp": "EPS $0.99 · revenue $8.21B · comps +18.3% · next-yr EPS growth 15%", "prior1m": 1.33, "actual": -6.3, "sp500": 0.19, "explanation": "Investors fixated on the soft outlook, as planned pay increases and China Covid disruption pressured margins and growth. Stifel downgraded the stock on inflation and wage-investment concerns, and shares fell 6.30% even though the S&P 500 rose 0.19%.", "vol": 0.97, "n1": 3.52, "n5": 10.22, "sec": 0.26, "src": ["CNBC"]},
  {"id": "SBUX-2022-10-24", "ticker": "SBUX", "company": "Starbucks Corporation", "sector": "Consumer Discretionary", "type": "macro", "date": "2022-10-24", "headline": "China's leadership reshuffle puts Covid policy in focus for {co}'s growth market", "summary": "China's president locked in a third term and filled the party's top ranks with allies, raising questions over whether strict zero-Covid rules would stay in place. {Co} was in the middle of a rapid store expansion there, with about 6,000 locations and plans for many more.", "prior1m": 0.01, "actual": -5.47, "sp500": 1.19, "explanation": "U.S.-listed Chinese stocks sold off on the political reshuffle and worries that zero-Covid would persist. Starbucks, with about 6,000 China stores and aggressive expansion targets, fell 5.47% while the S&P 500 rose 1.19%, so the drop was well out of step with the market.", "vol": 2.04, "n1": 1.73, "n5": 3.38, "sec": 0.41, "src": ["CNBC"]},
  {"id": "SBUX-2024-10-23", "ticker": "SBUX", "company": "Starbucks Corporation", "sector": "Consumer Discretionary", "type": "earnings", "date": "2024-10-23", "headline": "{Co} reports a sharp sales drop, pulls its annual outlook and lifts its dividend", "summary": "In preliminary quarterly results, {co} reported revenue down 3% to $9.1 billion, global same-store sales down 7% and adjusted earnings of $0.80 per share, against $1.03 per share and $9.38 billion expected. It suspended its annual forecast, citing the new chief executive and the state of the business, while raising its dividend.", "exp": "EPS $1.03 · revenue $9.38B", "prior1m": 0.8, "actual": 0.86, "sp500": -0.92, "explanation": "Shares slipped more than 3% after hours on the miss and the withdrawn guidance, yet Starbucks closed up 0.86% as the dip reversed. The S&P 500 fell 0.92% that day, so the stock outperformed.", "vol": 3.45, "n1": -0.51, "n5": -0.34, "sec": -1.57, "src": ["CNBC"]},
  {"id": "SBUX-2025-04-30", "ticker": "SBUX", "company": "Starbucks Corporation", "sector": "Consumer Discretionary", "type": "earnings", "date": "2025-04-30", "headline": "{Co} misses profit and sales forecasts as same-store sales decline again", "summary": "{Co} earned $0.41 per share excluding items versus $0.49 expected, on revenue of $8.76 billion versus $8.82 billion forecast. Global same-store sales fell 1%, a fifth straight quarterly decline, and operating margin shrank to 6.9% from 12.8% a year earlier.", "exp": "EPS $0.49 · revenue $8.82B", "prior1m": -13.18, "actual": -5.66, "sp500": 0.15, "explanation": "The EPS miss and steep margin squeeze hurt, with shares down nearly 9% premarket before narrowing the drop to 5.66% by the close. The stock was already down about 13% over the prior month, and the S&P 500 rose 0.15%.", "vol": 2.96, "n1": 2.45, "n5": 3.32, "sec": -0.91, "src": ["CNBC"]},
  {"id": "SBUX-2025-07-30", "ticker": "SBUX", "company": "Starbucks Corporation", "sector": "Consumer Discretionary", "type": "earnings", "date": "2025-07-30", "headline": "{Co} posts a revenue beat but a deeper same-store sales drop than forecast", "summary": "{Co} reported revenue of $9.5 billion versus $9.31 billion expected and adjusted earnings of $0.50 per share versus $0.65 expected. Global same-store sales fell 2%, steeper than the 1.3% decline analysts projected, though North America beat forecasts and China same-store sales rose 2%.", "exp": "EPS $0.65 · revenue $9.31B · global comps -1.3%", "prior1m": 0.92, "actual": -0.22, "sp500": -0.12, "explanation": "Shares rose about 4% after hours but the gain vanished by the close: the revenue beat and better North America comps were offset by a deeper-than-expected global comp decline. Starbucks closed down 0.22% versus a 0.12% decline for the S&P 500.", "vol": 2.01, "n1": -3.88, "n5": -4.06, "sec": -0.63, "src": ["CNBC"]},
  {"id": "SBUX-2026-01-28", "ticker": "SBUX", "company": "Starbucks Corporation", "sector": "Consumer Discretionary", "type": "earnings", "date": "2026-01-28", "headline": "{Co} posts its first traffic growth in two years but misses on profit", "summary": "{Co} reported adjusted earnings of $0.56 per share versus $0.59 expected, on revenue of $9.92 billion versus $9.67 billion forecast. Global same-store sales rose 4%, beating the 2.3% estimate, and its annual outlook targets profit of $2.15 to $2.40 per share, a range centered below the $2.35 analysts expected.", "exp": "EPS $0.59 · revenue $9.67B · comps +2.3% · FY EPS $2.35", "prior1m": 12.51, "actual": -0.59, "sp500": -0.01, "explanation": "Shares were up about 7% premarket on the traffic recovery, but the gains faded after a 12.5% run in the prior month, an EPS miss and a profit guide centered below consensus. Starbucks closed down 0.59% on a flat S&P 500 (-0.01%).", "vol": 1.89, "n1": -1.35, "n5": 1.9, "sec": -0.75, "src": ["CNBC"]},
  {"id": "SBUX-2026-04-29", "ticker": "SBUX", "company": "Starbucks Corporation", "sector": "Consumer Discretionary", "type": "earnings", "date": "2026-04-29", "headline": "{Co} raises its full-year same-store sales and profit targets after a strong quarter", "summary": "{Co} earned $0.50 per share excluding items versus $0.43 expected, on revenue of $9.53 billion versus $9.16 billion forecast. Global same-store sales grew 6.2% against about 4% expected, and {co} lifted its annual same-store sales growth target to at least 5% from 3% and raised its profit range.", "exp": "EPS $0.43 · revenue $9.16B · comps +4%", "prior1m": 12.06, "actual": 8.45, "sp500": -0.04, "explanation": "A large beat, strong U.S. traffic and a raised outlook (EPS $2.25-$2.45 from $2.15-$2.40) drove the stock up 8.45% while the S&P 500 was flat (-0.04%). Shares were up about 5% after hours, and the stock had already gained 12% in the prior month.", "vol": 1.9, "n1": -0.16, "n5": 0.89, "sec": -0.15, "src": ["CNBC"]},
  {"id": "TSLA-2018-09-28", "ticker": "TSLA", "company": "Tesla, Inc.", "sector": "Consumer Discretionary", "type": "other", "date": "2018-09-28", "headline": "Regulator sues {co}'s CEO, alleging his take-private tweet misled investors", "summary": "The securities regulator filed a civil fraud suit against {co}'s chief executive, saying his claim that financing was locked in for a $420-a-share take-private deal was false and misleading. It says he had agreed no terms with any funding source, and seeks penalties plus a ban on him serving as an officer or director of a public company.", "prior1m": -3.68, "actual": -13.9, "sp500": 0.0, "explanation": "The SEC suit landed after Thursday's close and threatened to remove Elon Musk from Tesla's leadership, so shares gapped down and closed 13.90% lower with the S&P 500 flat. A weekend settlement helped the stock rebound 17.35% on the next session.", "vol": 3.82, "n1": 17.35, "n5": -1.07, "sec": -0.09, "src": ["CNBC", "SEC filing"]},
  {"id": "TSLA-2018-10-25", "ticker": "TSLA", "company": "Tesla, Inc.", "sector": "Consumer Discretionary", "type": "earnings", "date": "2018-10-25", "headline": "{Co} posts a surprise quarterly profit and says it expects to stay profitable", "summary": "{Co} reported revenue of about $6.8 billion, above forecasts of roughly $6.3 billion, and adjusted earnings of about $2.90 a share, while analysts had expected a loss of about 19 cents. Output of its mass-market sedan topped 53,000 units and free cash flow was positive. Management said it expects another profit in the coming quarter.", "exp": "EPS -$0.19 · revenue $6.33B", "prior1m": -3.73, "actual": 9.14, "sp500": 1.86, "explanation": "Tesla swung to a large adjusted profit when analysts had expected a loss, with Model 3 output above 53,000 and $881 million of free cash flow easing worries about its funding. The stock rose 9.1%, outpacing a 1.9% rebound in the S&P 500.", "vol": 5.13, "n1": 5.09, "n5": 9.34, "sec": 3.02, "src": ["CNBC"]},
  {"id": "TSLA-2019-01-31", "ticker": "TSLA", "company": "Tesla, Inc.", "sector": "Consumer Discretionary", "type": "earnings", "date": "2019-01-31", "headline": "{Co} tops revenue forecasts but misses on adjusted earnings; finance chief to retire", "summary": "{Co} posted revenue of about $7.2 billion, above forecasts, but adjusted earnings of $1.93 a share were below the roughly $2.20 expected. It guided to 360,000 to 400,000 deliveries for the year ahead and said its finance chief is retiring.", "exp": "EPS $2.20 · revenue $7.08B", "prior1m": -7.52, "actual": -0.57, "sp500": 0.86, "explanation": "Revenue beat but adjusted EPS missed the $2.20 consensus, and shares slid about 5% after hours. Having risen 3.8% the session before, Tesla ended only 0.6% lower, lagging the S&P 500's 0.9% gain.", "vol": 3.57, "n1": 1.69, "n5": 0.16, "sec": 0.91, "src": ["CNBC"]},
  {"id": "TSLA-2019-03-15", "ticker": "TSLA", "company": "Tesla, Inc.", "sector": "Consumer Discretionary", "type": "product", "date": "2019-03-15", "headline": "{Co} unveils Model Y compact SUV, with deliveries over a year away", "summary": "At an evening event at its Los Angeles design studio, {co} revealed the Model Y, a compact electric SUV priced from $39,000 to $60,000 depending on options. First deliveries of the higher-priced versions were about 18 months away, and the $39,000 base version was about two years out.", "prior1m": -4.55, "actual": -5.01, "sp500": 0.5, "explanation": "Tesla fell 5.01% while the S&P 500 rose 0.50%, as analysts called the Model Y reveal underwhelming and a classic sell-the-news event. Deliveries were still 18 to 24 months away, and one analyst saw the new $2,500 deposits as a capital-raising exercise, feeding cash concerns.", "vol": 3.65, "n1": -2.16, "n5": -3.96, "sec": 0.3, "src": ["CNBC"]},
  {"id": "TSLA-2020-11-17", "ticker": "TSLA", "company": "Tesla, Inc.", "sector": "Consumer Discretionary", "type": "other", "date": "2020-11-17", "headline": "{Co} will be added to the S&P 500, the largest company ever to join the index", "summary": "S&P Dow Jones Indices said {co} will join its flagship benchmark in a few weeks, after meeting the profit requirements for membership. Funds that track the index, with trillions of dollars indexed, will have to buy the shares. The announcement came after trading had ended.", "prior1m": -7.18, "actual": 8.21, "sp500": -0.48, "explanation": "S&P 500 inclusion forces index funds to buy shares of the largest company ever added to the benchmark. Shares jumped over 13% after hours and closed up 8.2%, while the S&P 500 slipped 0.5%.", "vol": 5.21, "n1": 10.2, "n5": 25.76, "sec": -0.42, "src": ["CNBC"]},
  {"id": "TSLA-2021-10-25", "ticker": "TSLA", "company": "Tesla, Inc.", "sector": "Consumer Discretionary", "type": "other", "date": "2021-10-25", "headline": "Hertz plans to buy 100,000 of {co}'s cars in a record electric-vehicle order", "summary": "Hertz plans to buy 100,000 of {co}'s electric vehicles to electrify its rental fleet, with most cars due over roughly the next 14 months. Bloomberg valued the order at about $4 billion and called it the largest electric-vehicle purchase ever.", "prior1m": 20.98, "actual": 12.66, "sp500": 0.47, "explanation": "Tesla jumped 12.66% to a record close while the S&P 500 rose only 0.47%. A 100,000-car order worth about $4 billion validated demand from a mainstream fleet buyer and pushed Tesla's market value above $1 trillion for the first time.", "vol": 1.81, "n1": -0.63, "n5": 17.93, "sec": 2.48, "src": ["CNBC", "Fortune"]},
  {"id": "TSLA-2022-11-10", "ticker": "TSLA", "company": "Tesla, Inc.", "sector": "Consumer Discretionary", "type": "macro", "date": "2022-11-10", "headline": "US consumer prices rise less than forecast as annual inflation slows to 7.7%", "summary": "The monthly consumer price report showed annual inflation of 7.7% against forecasts of 7.9%, down from 8.2% a month earlier, with core inflation at 6.3% versus 6.5% expected. Investors were debating how many more big rate hikes the Fed would need, a key worry for growth-oriented companies such as {co}.", "exp": "CPI 7.9% y/y · core 6.5% y/y", "prior1m": -20.39, "actual": 7.39, "sp500": 5.54, "explanation": "The cooler CPI pulled rate-hike bets and yields lower, lifting the S&P 500 5.54%, its biggest rally since April 2020. Tesla, a high-beta growth stock that had dropped about 20% over the prior month, rose 7.39% and outpaced the index.", "vol": 3.31, "n1": 2.75, "n5": -3.96, "sec": 7.31, "src": ["CNBC"]},
  {"id": "TSLA-2023-12-01", "ticker": "TSLA", "company": "Tesla, Inc.", "sector": "Consumer Discretionary", "type": "product", "date": "2023-12-01", "headline": "{Co} starts Cybertruck deliveries with a base price far above original target", "summary": "At a delivery event in Texas, {co} handed over its first Cybertrucks, years after the truck was first promised. The base rear-drive model starts at $60,990 versus the $39,900 once promised, and the top Cyberbeast costs $99,990. The base model is due well after the first deliveries.", "prior1m": 21.65, "actual": -0.52, "sp500": 0.59, "explanation": "Tesla slipped just 0.52% (S&P 500 +0.59%), recovering from a morning slide of more than 2% on the higher price. RBC called the Cybertruck a halo car that would not be a key driver of the stock, and the shares had already fallen 1.66% the session before.", "vol": 3.2, "n1": -1.36, "n5": 2.1, "sec": 1.37},
  {"id": "TSLA-2024-04-24", "ticker": "TSLA", "company": "Tesla, Inc.", "sector": "Consumer Discretionary", "type": "earnings", "date": "2024-04-24", "headline": "{Co} misses profit and sales forecasts but speeds up cheaper-model launch", "summary": "{Co} reported adjusted earnings of 45 cents a share on $21.3 billion of revenue, below forecasts of 51 cents and $22.15 billion, and free cash flow turned negative at about $2.5 billion. Management said new, more affordable models could start production well ahead of the earlier schedule.", "exp": "EPS $0.51 · revenue $22.15B", "prior1m": -15.31, "actual": 12.06, "sp500": 0.02, "explanation": "Tesla rose 12.06% with the S&P 500 flat (+0.02%). Shares were down over 40% for the year on weak deliveries and reports that the cheaper model would be cancelled, so Musk's pledge to accelerate new models, plus robotaxi and AI plans, outweighed the earnings miss.", "vol": 3.15, "n1": 4.97, "n5": 11.02, "sec": 0.96, "src": ["CNBC"]},
  {"id": "TSLA-2026-07-23", "ticker": "TSLA", "company": "Tesla, Inc.", "sector": "Consumer Discretionary", "type": "earnings", "date": "2026-07-23", "headline": "{Co} posts record sales but a big profit shortfall as AI spending climbs", "summary": "{Co} reported revenue of $28.2 billion, well above forecasts, but adjusted earnings of 33 cents a share missed the roughly 51 cents expected. Gross margin was 16.8% versus about 19.4% expected, operating margin fell to 1.4%, and free cash flow turned negative as capital spending more than doubled.", "exp": "EPS $0.51 · revenue $25.71B · gross margin 19.4%", "prior1m": -7.66, "actual": -14.52, "sp500": -1.21, "explanation": "Record revenue and deliveries could not offset a 1.4% operating margin, negative free cash flow of $1.1 billion and $5.8 billion of quarterly capex. Tesla fell 14.5% in a tech sell-off over AI spending, including Alphabet's, with the S&P 500 down 1.2% and oil jumping.", "vol": 3.04, "n1": -2.08, "n5": -3.39, "sec": -4.61, "src": ["CNBC", "Motley Fool"]},
  {"id": "UNH-2018-01-30", "ticker": "UNH", "company": "UnitedHealth Group Incorporated", "sector": "Healthcare", "type": "other", "date": "2018-01-30", "headline": "Amazon, Berkshire and JPMorgan plan a joint health-care company", "summary": "Three giant employers said they would try to cut health costs for their U.S. workers through an independent company free of profit-making incentives. The effort was in early planning, with operating details to come later. {Co} is among the largest health insurers and benefit managers serving U.S. employers.", "prior1m": 12.22, "actual": -4.35, "sp500": -1.09, "explanation": "UnitedHealth fell 4.35% on about 3.4x normal volume, likely on fears that three powerful employers could disrupt insurers and pharmacy-benefit managers despite the lack of operating details. The S&P 500 fell 1.09%, so roughly 3 points of the drop were stock-specific.", "vol": 1.05, "n1": 0.05, "n5": -4.85, "sec": -2.1},
  {"id": "UNH-2020-11-04", "ticker": "UNH", "company": "UnitedHealth Group Incorporated", "sector": "Healthcare", "type": "macro", "date": "2020-11-04", "headline": "Vote count points to split government, easing worries over sweeping health reform", "summary": "Returns from a presidential election showed the challenger leading, but his party apparently falling short of full control of Congress. That made sweeping ideas like a government-run insurance plan look much harder to pass. {Co} had been seen as exposed to such proposals because private insurance drives much of its profit.", "prior1m": 3.0, "actual": 10.33, "sp500": 2.2, "explanation": "UnitedHealth surged 10.33% on about 3.6x normal volume while the S&P 500 rose 2.2%. A Democratic sweep looked unlikely, cutting the odds of a public option or Medicare-for-All-style changes that threatened insurer economics, so insurers likely rallied far more than the market.", "vol": 1.54, "n1": -0.05, "n5": -0.81, "sec": 4.44},
  {"id": "UNH-2022-03-29", "ticker": "UNH", "company": "UnitedHealth Group Incorporated", "sector": "Healthcare", "type": "ma", "date": "2022-03-29", "headline": "{Co} to buy home-health firm LHC Group for $170 a share", "summary": "{Co}'s health services arm agreed to pay $170 per share in cash for a large provider of home health and hospice care, a deal worth about $5.4 billion. The purchase extends {co}'s push into value-based care delivered in patients' homes.", "prior1m": 7.84, "actual": -0.48, "sp500": 1.23, "explanation": "UnitedHealth slipped 0.48% while the S&P 500 gained 1.23%. A roughly $5.4 billion acquisition is only about 1% of UnitedHealth's market value and acquirers rarely get credit on deal day, so the news was largely a non-event for the stock, which lagged a rising market.", "vol": 1.51, "n1": 1.98, "n5": 1.38, "sec": 0.59, "src": ["SEC filing"]},
  {"id": "UNH-2023-06-26", "ticker": "UNH", "company": "UnitedHealth Group Incorporated", "sector": "Healthcare", "type": "ma", "date": "2023-06-26", "headline": "{Co} to buy home-health provider Amedisys for $101 a share", "summary": "{Co}'s health services arm signed a deal to buy a leading home-health and hospice provider for $101 per share in cash, about $3.3 billion. The target had earlier agreed to merge with another company, and the new offer replaced that plan.", "prior1m": -0.51, "actual": 0.43, "sp500": -0.45, "explanation": "UnitedHealth edged up 0.43% (S&P 500 -0.45%) on below-average volume. The roughly $3.3 billion Amedisys deal was under 1% of UnitedHealth's market value and immaterial to earnings, so the market treated it as a small bolt-on rather than a catalyst.", "vol": 1.57, "n1": 0.73, "n5": -0.25, "sec": -0.57, "src": ["SEC filing"]},
  {"id": "UNH-2024-04-16", "ticker": "UNH", "company": "UnitedHealth Group Incorporated", "sector": "Healthcare", "type": "earnings", "date": "2024-04-16", "headline": "Health insurer beats profit and revenue forecasts despite cyberattack costs", "summary": "{Co} posted adjusted earnings of $6.91 per share on revenue of $99.8 billion, both above Wall Street forecasts, even as a cyberattack on one of its technology units cost about 74 cents per share. It kept its full-year adjusted earnings outlook at $27.50 to $28.00 per share.", "exp": "EPS $6.61 · revenue $99.26B", "prior1m": -9.21, "actual": 5.22, "sp500": -0.21, "explanation": "UnitedHealth rose 5.22% as adjusted EPS of $6.91 and revenue of $99.8B topped LSEG forecasts of $6.61 and $99.26B and the adjusted outlook held, easing cyberattack worries. The stock had fallen 9.2% in the prior month, likely magnifying the relief; the S&P 500 slipped 0.21%.", "vol": 1.46, "n1": 2.15, "n5": 3.69, "sec": 0.04, "src": ["CNBC", "SEC filing"]},
  {"id": "UNH-2025-04-08", "ticker": "UNH", "company": "UnitedHealth Group Incorporated", "sector": "Healthcare", "type": "other", "date": "2025-04-08", "headline": "Government finalizes far bigger Medicare Advantage payment raise than proposed", "summary": "The federal agency that sets Medicare Advantage payment rates released its final rates for the coming year, projecting an average 5.06% increase in plan payments, more than double the 2.23% it had proposed earlier. {Co} is the largest Medicare Advantage insurer, so the rates directly affect its senior-care profits.", "prior1m": 6.33, "actual": 5.41, "sp500": -1.57, "explanation": "UnitedHealth rose 5.41% while the S&P 500 fell 1.57% in a tariff-driven rout. The final rate notice (+5.06% versus +2.23% proposed) came out after the prior close and was far better than feared for the largest Medicare Advantage insurer, so the stock rose against the market.", "vol": 1.94, "n1": 4.6, "n5": 5.52, "sec": -1.11},
  {"id": "UNH-2025-05-15", "ticker": "UNH", "company": "UnitedHealth Group Incorporated", "sector": "Healthcare", "type": "other", "date": "2025-05-15", "headline": "Report says criminal probe is examining {co}'s Medicare Advantage billing", "summary": "A newspaper reported that federal prosecutors had opened a criminal investigation into possible Medicare fraud tied to {co}'s billing for Medicare Advantage plans. {Co} said it had not been notified of any such probe. The report came days after {co} suspended its annual outlook and replaced its chief executive.", "prior1m": -47.53, "actual": -10.93, "sp500": 0.41, "explanation": "UnitedHealth plunged 10.93% on about 8.7x normal volume after the Wall Street Journal reported a criminal Justice Department probe of its Medicare Advantage billing. It was already down 47.5% over the prior month; the S&P 500 rose 0.41%.", "vol": 4.14, "n1": 6.4, "n5": 8.14, "sec": 1.31, "src": ["CNBC", "SEC filing"]},
  {"id": "UNH-2025-08-15", "ticker": "UNH", "company": "UnitedHealth Group Incorporated", "sector": "Healthcare", "type": "other", "date": "2025-08-15", "headline": "Berkshire Hathaway discloses a $1.6 billion position in {co}", "summary": "A quarterly regulatory filing from Warren Buffett's conglomerate showed it had built a stake of about 5 million shares, worth roughly $1.6 billion, in {co} during the prior quarter. The filing arrived as {co} was working through rising medical costs and a federal investigation.", "prior1m": -9.68, "actual": 11.98, "sp500": -0.29, "explanation": "UnitedHealth jumped 11.98% (S&P 500 -0.29%) on 3.5x normal volume. Berkshire's filing, made after the prior close, showed about 5.04 million shares worth roughly $1.57 billion, which investors read as a vote of confidence from a famously value-focused investor.", "vol": 3.11, "n1": 1.47, "n5": 1.12, "sec": 1.68, "src": ["SEC filing"]},
  {"id": "UNH-2026-04-21", "ticker": "UNH", "company": "UnitedHealth Group Incorporated", "sector": "Healthcare", "type": "earnings", "date": "2026-04-21", "headline": "Insurer's quarterly profit tops forecasts and full-year outlook is raised", "summary": "{Co} reported adjusted earnings of $7.23 per share on revenue of $111.7 billion, with a medical care ratio of 83.9%, 90 basis points better than a year earlier. It lifted its adjusted earnings outlook to more than $18.25 per share, up from more than $17.75 set at the start of the year.", "exp": "EPS $6.46", "prior1m": 17.38, "actual": 6.96, "sp500": -0.63, "explanation": "UnitedHealth rose 6.96% on 3.2x normal volume: adjusted EPS of $7.23 beat the $6.46 consensus by about 12%, the medical care ratio improved and guidance was raised. It had already gained 17.4% in the prior month, yet still climbed while the S&P 500 fell 0.63%.", "vol": 3.3, "n1": 2.17, "n5": 6.0, "sec": -1.02, "src": ["SEC filing"]},
  {"id": "UNH-2026-10-13", "ticker": "UNH", "company": "UnitedHealth Group Incorporated", "sector": "Healthcare", "type": "earnings", "date": "2026-10-13", "headline": "Insurer posts quarterly earnings above forecasts and raises its outlook", "summary": "{Co} reported adjusted earnings of $4.69 per share on revenue of $112.7 billion, with a medical care ratio of 88.4% helped by $610 million of favorable reserve development. It raised its full-year adjusted earnings outlook to at least $20.50 per share, up from a $19.50 to $20.00 range.", "exp": "EPS $4.12", "prior1m": -0.15, "actual": -0.2, "sp500": -0.02, "explanation": "UnitedHealth closed 0.20% lower (S&P 500 -0.02%) despite adjusted EPS of $4.69 versus a $4.12 consensus and a raised outlook. Part of the beat came from $610M of favorable reserve development, which may have weakened its quality; the stock gained 4.7% the next session.", "vol": 1.35, "n1": 4.73, "n5": 10.99, "sec": -1.35, "src": ["SEC filing"]},
  {"id": "WMT-2018-04-30", "ticker": "WMT", "company": "Walmart Inc.", "sector": "Consumer Staples", "type": "ma", "date": "2018-04-30", "headline": "{Co} agrees to merge its UK Asda chain with Sainsbury's, keeping a 42% stake", "summary": "{Co} said it will combine its Asda supermarket chain with rival J Sainsbury in a roughly $10 billion transaction, creating a UK grocer with about 2,800 stores. {Co} would receive about $4.1 billion in cash and hold 42% of the combined group, and expects roughly $687 million in synergies.", "prior1m": 1.44, "actual": 1.34, "sp500": -0.82, "explanation": "Walmart rose 1.34% on a down day for the S&P 500 (-0.82%). Analysts saw the deal as good for Walmart: it exits a UK grocery market where Asda had lagged Aldi, Lidl and Tesco, collects about $4.1B in cash and keeps a 42% stake in a bigger group.", "vol": 1.88, "n1": -1.19, "n5": -3.38, "sec": -0.63},
  {"id": "WMT-2018-05-09", "ticker": "WMT", "company": "Walmart Inc.", "sector": "Consumer Staples", "type": "ma", "date": "2018-05-09", "headline": "{Co} agrees to buy a majority stake in India's Flipkart for $16B", "summary": "{Co} agreed to pay about $16 billion for roughly 77% of Flipkart, a leading Indian e-commerce company, funded with newly issued debt and cash. The deal puts {co} up against Amazon in a key growth market, but {co} warned it would trim this fiscal year's EPS by about 25 to 30 cents if the deal closes in its second quarter.", "prior1m": -1.1, "actual": -3.13, "sp500": 0.97, "explanation": "Walmart fell 3.13% as investors weighed the $16B price tag, the new debt and the guided 25-30 cent hit to fiscal 2019 EPS, while the S&P 500 rose 0.97%. The stock was indicated about 3.5% lower pre-market.", "vol": 1.84, "n1": -0.45, "n5": 3.7, "sec": 0.14, "src": ["CNBC"]},
  {"id": "WMT-2019-11-14", "ticker": "WMT", "company": "Walmart Inc.", "sector": "Consumer Staples", "type": "earnings", "date": "2019-11-14", "headline": "{Co} beats profit forecasts and narrows its full-year outlook to a slight increase", "summary": "{Co} earned an adjusted $1.16 a share versus about $1.09 expected, while revenue of $127.99 billion landed slightly under forecasts. U.S. comparable sales rose 3.2%, a touch above expectations. {Co} also firmed up its full-year EPS outlook to a slight increase, from a prior range spanning a slight decrease to a slight increase.", "exp": "EPS $1.09 · revenue $128.65B · U.S. comps +3.1%", "prior1m": 0.62, "actual": -0.27, "sp500": 0.08, "explanation": "Walmart ended nearly flat (-0.27%; S&P +0.08%). The EPS beat, firmer outlook and better U.S. comps were offset by a small revenue miss, and with the shares up more than 30% for the year, much of the good news looked priced in. It touched a 52-week high before fading.", "vol": 0.74, "n1": -1.48, "n5": -0.65, "sec": -0.03, "src": ["CNBC"]},
  {"id": "WMT-2020-09-01", "ticker": "WMT", "company": "Walmart Inc.", "sector": "Consumer Staples", "type": "product", "date": "2020-09-01", "headline": "{Co} unveils a paid membership program to take on Amazon Prime", "summary": "{Co} introduced a subscription service priced at $98 a year or $12.95 a month, below Prime's annual fee. Members get unlimited free delivery on orders of $35 or more, fuel discounts of up to 5 cents a gallon and a Scan & Go app that lets them skip checkout lines. The service goes live nationwide two weeks later.", "prior1m": 7.3, "actual": 6.29, "sp500": 0.75, "explanation": "Walmart rose 6.29%, hitting a 52-week high intraday, as investors saw a direct answer to Amazon Prime that could deepen customer loyalty; CNBC put the gain at about $24B of market value. The S&P 500 added 0.75%, so the move was mostly stock-specific.", "vol": 1.48, "n1": 0.06, "n5": -5.22, "sec": 0.11, "src": ["CNBC", "Motley Fool"]},
  {"id": "WMT-2021-02-18", "ticker": "WMT", "company": "Walmart Inc.", "sector": "Consumer Staples", "type": "earnings", "date": "2021-02-18", "headline": "{Co} misses profit forecast, flags slower sales and higher wage spending", "summary": "{Co} reported adjusted EPS of $1.39 versus about $1.51 expected, though revenue of $152.1 billion and 8.6% U.S. comparable sales growth beat forecasts. {Co} guided to moderating sales and EPS flat to slightly higher excluding divestitures, with capital spending near $14 billion and its average U.S. wage rising above $15 an hour.", "exp": "EPS $1.51 · revenue $148.30B · U.S. comps +5.8%", "prior1m": 1.77, "actual": -6.48, "sp500": -0.44, "explanation": "Walmart fell 6.48% (S&P -0.44%) as the EPS miss, a guide for slower sales after a pandemic-boosted year, and heavier wage and capex spending outweighed a big revenue and comp beat. Investors focused on the weaker profit outlook.", "vol": 0.95, "n1": 0.49, "n5": -4.15, "sec": -0.06, "src": ["CNBC"]},
  {"id": "WMT-2022-05-17", "ticker": "WMT", "company": "Walmart Inc.", "sector": "Consumer Staples", "type": "earnings", "date": "2022-05-17", "headline": "{Co} cuts its profit outlook as fuel, labor and inventory costs squeeze margins", "summary": "{Co} earned an adjusted $1.30 a share, far below the $1.48 analysts expected, though revenue of $141.6 billion topped forecasts. It raised its sales growth outlook to about 4% but now sees full-year EPS falling about 1%, versus a prior forecast of mid-single-digit growth, citing fuel, labor and excess inventory.", "exp": "EPS $1.48 · revenue $138.94B", "prior1m": -5.65, "actual": -11.38, "sp500": 2.02, "explanation": "Walmart fell 11.38% as a big EPS miss and a swing from expected profit growth to a decline showed inflation eating into margins at a consumer bellwether. The S&P 500 rose 2.02% that day, so the drop was entirely stock-specific.", "vol": 1.3, "n1": -6.79, "n5": -5.5, "sec": -0.69, "src": ["CNBC"]},
  {"id": "WMT-2024-08-15", "ticker": "WMT", "company": "Walmart Inc.", "sector": "Consumer Staples", "type": "earnings", "date": "2024-08-15", "headline": "{Co} lifts its full-year profit forecast on broad-based sales growth", "summary": "{Co} reported quarterly revenue of $169.3 billion, up 4.8%, with adjusted earnings of $0.67 a share and U.S. same-store sales up 4.2%. E-commerce grew 21% and advertising 26%. {Co} raised its full-year adjusted EPS outlook to $2.35-$2.43 from $2.23-$2.37 and lifted its operating income growth range to 6.5%-8%.", "exp": "EPS $0.65 · revenue $168.63B", "prior1m": -0.84, "actual": 6.58, "sp500": 1.61, "explanation": "Walmart rose 6.58% because the raised outlook (adjusted operating income growth lifted from 4-6% to 6.5-8%) and fast e-commerce and ad growth showed its newer profit streams scaling. The S&P 500 also gained 1.61%, but Walmart beat it by about 5 points.", "vol": 1.27, "n1": 0.37, "n5": 3.28, "sec": 1.03, "src": ["SEC filing"]},
  {"id": "WMT-2025-10-14", "ticker": "WMT", "company": "Walmart Inc.", "sector": "Consumer Staples", "type": "product", "date": "2025-10-14", "headline": "{Co} teams up with OpenAI so shoppers can buy items directly inside ChatGPT", "summary": "{Co} and OpenAI announced a partnership letting customers buy {co}'s products directly through ChatGPT's instant checkout feature. No financial terms or launch date were disclosed. The tie-up extends {co}'s push into AI-driven shopping, alongside its own in-app shopping assistant.", "prior1m": -1.32, "actual": 4.98, "sp500": -0.16, "explanation": "Walmart rose 4.98% to a 52-week high intraday as investors saw it moving early into AI-agent shopping, though no terms or start date were given. The S&P 500 slipped 0.16%, so the jump was stock-specific.", "vol": 1.13, "n1": 1.7, "n5": -0.92, "sec": 1.61, "src": ["CNBC"]},
  {"id": "WMT-2025-11-14", "ticker": "WMT", "company": "Walmart Inc.", "sector": "Consumer Staples", "type": "other", "date": "2025-11-14", "headline": "{Co} says its longtime CEO will retire, naming its U.S. chief as successor", "summary": "{Co} announced that its CEO of nearly 12 years will retire in about two and a half months, handing the job to the head of its U.S. business, a three-decade veteran who began as an hourly store associate. The outgoing chief stays on as an adviser for a year. The surprise news came about a week before quarterly results.", "prior1m": 0.41, "actual": -0.06, "sp500": -0.05, "explanation": "Walmart fell about 3% pre-market on the surprise, but the dip faded and it closed down just 0.06%, in line with the S&P 500 (-0.05%): an orderly handoff to a company insider, with the stock up more than 300% under McMillon.", "vol": 1.25, "n1": 0.46, "n5": 2.77, "sec": -0.08, "src": ["CNBC"]},
  {"id": "WMT-2026-08-20", "ticker": "WMT", "company": "Walmart Inc.", "sector": "Consumer Staples", "type": "earnings", "date": "2026-08-20", "headline": "{Co} raises its yearly EPS outlook, but U.S. sales growth and next-quarter guide lag", "summary": "{Co} posted adjusted EPS of $0.81 versus about $0.74 expected, on revenue up about 6% to $187.9 billion, and raised full-year EPS guidance to $2.80-$2.87. But U.S. same-store sales growth of 2.6% trailed the roughly 3.8% expected, and next-quarter guidance implied sales below estimates as {co} reinvests tariff refunds in lower prices.", "exp": "EPS $0.74 · revenue $186.77B", "prior1m": 0.05, "actual": -9.15, "sp500": -0.87, "explanation": "Walmart fell 9.15% despite the beat-and-raise: U.S. comps missed, the third-quarter outlook was soft, and profit growth leaned on a roughly 750 bp tariff-refund benefit that management is largely reinvesting in lower prices. The S&P 500 slipped 0.87%.", "vol": 1.68, "n1": -0.13, "n5": -1.17, "sec": -1.41},
  {"id": "XOM-2018-04-27", "ticker": "XOM", "company": "Exxon Mobil Corporation", "sector": "Energy", "type": "earnings", "date": "2018-04-27", "headline": "{Co} posts quarterly profit of $1.09 a share, a few cents short of forecasts", "summary": "{Co}'s quarterly profit missed the Street's estimate as refining and chemicals earnings weakened. Oil and gas production earnings improved sharply, but total output fell from the prior quarter and an earthquake in Papua New Guinea cost about $80 million.", "exp": "EPS $1.12", "prior1m": 9.27, "actual": -3.8, "sp500": 0.11, "explanation": "Exxon Mobil fell 3.8% while the S&P 500 edged up 0.11%. EPS of $1.09 missed the $1.12 consensus as downstream profit fell about 16%, chemicals about 14% and output dropped sequentially; a 50% jump in upstream earnings could not offset it after a 9% run-up in the prior month.", "vol": 1.61, "n1": -0.05, "n5": -1.14, "sec": -1.06, "src": ["CNBC"]},
  {"id": "XOM-2019-09-16", "ticker": "XOM", "company": "Exxon Mobil Corporation", "sector": "Energy", "type": "macro", "date": "2019-09-16", "headline": "Drone strikes knock out more than half of Saudi Arabia's oil output", "summary": "Drones hit Saudi Aramco's giant Abqaiq processing plant and the Khurais oilfield, removing about 5.7 million barrels a day, roughly 5% of world supply. Washington pointed at Iran and authorized a release from emergency crude reserves. {Co} is a major integrated oil producer and refiner with operations across the globe.", "prior1m": 3.05, "actual": 1.5, "sp500": -0.31, "explanation": "Crude jumped about 15%, yet Exxon Mobil rose only 1.50% (S&P 500 -0.31%): as an integrated company, pricier crude helps its upstream but raises costs for its refining and chemicals units. Pure producers did better, with ConocoPhillips up 9.05% and Occidental up 6.01%.", "vol": 1.22, "n1": -0.76, "n5": -2.17, "sec": 3.36},
  {"id": "XOM-2019-12-10", "ticker": "XOM", "company": "Exxon Mobil Corporation", "sector": "Energy", "type": "other", "date": "2019-12-10", "headline": "Court clears {co} of misleading investors about climate-change costs", "summary": "A New York judge ruled in {co}'s favor in a securities-fraud case brought by the state attorney general, who sought up to $1.6 billion. The state alleged that {co} publicly used more conservative climate-cost projections than the ones used internally, but the court found no proof that any investor was misled and dismissed the case.", "prior1m": -1.57, "actual": -0.86, "sp500": -0.11, "explanation": "Exxon Mobil slipped 0.86% versus a 0.11% dip in the S&P 500, so the win did not lift the shares. The up-to-$1.6 billion sought was small for a company of its size and the verdict had no operational impact, so the ruling was a minor relief rather than a stock catalyst.", "vol": 1.29, "n1": -0.14, "n5": 0.9, "sec": 0.2, "src": ["CNBC"]},
  {"id": "XOM-2020-03-09", "ticker": "XOM", "company": "Exxon Mobil Corporation", "sector": "Energy", "type": "macro", "date": "2020-03-09", "headline": "Saudi Arabia discounts its crude and plans bigger output as OPEC+ talks collapse", "summary": "Russia refused deeper production cuts, ending the OPEC+ alliance. Saudi Arabia responded by discounting its crude by $6 to $8 a barrel for buyers worldwide and preparing to pump far closer to its full capacity. {Co} is one of the world's largest oil and gas producers and refiners.", "prior1m": -22.93, "actual": -12.22, "sp500": -7.6, "explanation": "Oil had its biggest drop since 1991, with US crude down 24.6% to $31.13, as the Saudi-Russian price war collided with coronavirus fears (S&P 500 -7.60%). Exxon Mobil fell 12.22%, less than Chevron (-15.37%) and pure producer ConocoPhillips (-24.84%).", "vol": 2.03, "n1": 3.7, "n5": -17.61, "sec": -20.14, "src": ["CNBC"]},
  {"id": "XOM-2020-08-25", "ticker": "XOM", "company": "Exxon Mobil Corporation", "sector": "Energy", "type": "other", "date": "2020-08-25", "headline": "Index committee drops {co} from the Dow after nearly a century", "summary": "The committee that picks the Dow's members announced that {co}, a member of the 30-stock average since the 1920s, will be replaced by software firm Salesforce in a three-company shake-up. Energy has shrunk to roughly 2.5% of the broad US large-cap benchmark, while technology now exceeds 28%.", "prior1m": -2.79, "actual": -3.17, "sp500": 0.36, "explanation": "Exxon Mobil fell 3.17% on the symbolic ouster from the Dow after 92 years, even though oil rose about 1.7% and the S&P 500 gained 0.36%. The drop was stock-specific: Chevron, which stayed in the index, slipped only 1.23% and ConocoPhillips was flat (-0.05%).", "vol": 2.69, "n1": -2.13, "n5": -3.55, "sec": -1.4, "src": ["CNBC"]},
  {"id": "XOM-2022-02-01", "ticker": "XOM", "company": "Exxon Mobil Corporation", "sector": "Energy", "type": "earnings", "date": "2022-02-01", "headline": "{Co} earns $8.9B for the quarter and beats analyst profit forecasts", "summary": "{Co} posted adjusted earnings of $2.05 a share, above the roughly $1.93 analysts expected, though revenue of $85B missed forecasts. Full-year operating cash flow reached $48B, its strongest in about a decade, debt fell by $20B, and a buyback of up to $10B is getting under way.", "exp": "EPS $1.93 · revenue $91.85B", "prior1m": 24.14, "actual": 6.41, "sp500": 0.69, "explanation": "Exxon Mobil rose 6.41% (S&P 500 +0.69%) as the earnings beat, decade-high cash flow, debt back to pre-pandemic levels and a new $10B buyback outweighed the revenue miss. Peers also gained (Chevron +2.63%, ConocoPhillips +3.29%) even though crude was flat.", "vol": 1.7, "n1": -0.26, "n5": -0.71, "sec": 3.56, "src": ["CNBC"]},
  {"id": "XOM-2023-10-11", "ticker": "XOM", "company": "Exxon Mobil Corporation", "sector": "Energy", "type": "ma", "date": "2023-10-11", "headline": "{Co} agrees to buy Pioneer Natural Resources in a $59.5B all-stock deal", "summary": "Pioneer holders will get 2.3234 shares of {co} for each share held, valuing Pioneer at $253 a share, an 18% premium to its last undisturbed close. The purchase would more than double {co}'s Permian Basin output to about 1.3 million barrels of oil equivalent a day.", "prior1m": -4.46, "actual": -3.59, "sp500": 0.43, "explanation": "Exxon Mobil fell 3.59% (S&P 500 +0.43%) as the buyer in a $59.5B all-stock deal, which means issuing a lot of new shares, while Pioneer rose only 1.44%. Part of the drop was sector-wide: crude fell 2-3% and Chevron lost 3.27%, though most shale producers barely moved.", "vol": 1.56, "n1": -0.02, "n5": 6.07, "sec": -1.29, "src": ["CNBC"]},
  {"id": "XOM-2026-01-12", "ticker": "XOM", "company": "Exxon Mobil Corporation", "sector": "Energy", "type": "other", "date": "2026-01-12", "headline": "Trump says he is inclined to shut {co} out of Venezuela's oil rebuild", "summary": "At a White House meeting with oil executives, {co}'s CEO said Venezuela's oil sector was too risky to invest in under its current laws and commercial terms. Trump later told reporters he was inclined to leave {co} out and criticized its response. {Co} left Venezuela after the government seized its assets there.", "prior1m": 5.38, "actual": -0.47, "sp500": 0.16, "explanation": "Exxon Mobil slipped only 0.47% (S&P 500 +0.16%, a record close): it has no Venezuelan operations at stake and its CEO had already called the country uninvestable, so being left out changed little near term. Chevron, the only US major still operating there, was flat (+0.14%).", "vol": 1.32, "n1": 2.02, "n5": 5.18, "sec": -0.71, "src": ["CNBC"]},
  {"id": "XOM-2026-01-30", "ticker": "XOM", "company": "Exxon Mobil Corporation", "sector": "Energy", "type": "earnings", "date": "2026-01-30", "headline": "{Co} posts adjusted EPS of $1.71 and revenue of $82.3B, both above estimates", "summary": "{Co} earned $1.71 per share excluding items on $82.31 billion of revenue, ahead of analyst forecasts on both lines. Full-year production was the highest in more than four decades on Permian and Guyana growth, and {co} kept its plan for about $20 billion of buybacks.", "exp": "EPS $1.68 · revenue $81.43B", "prior1m": 16.58, "actual": 0.63, "sp500": -0.43, "explanation": "Exxon Mobil gained just 0.63% (S&P 500 -0.43%). The beat was small ($1.71 vs $1.68) and shares had already run about 17% in the prior month to record levels, so the better-than-expected print was largely priced in; the stock dipped early, then closed slightly higher.", "vol": 1.37, "n1": -2.12, "n5": 5.41, "sec": 1.07, "src": ["CNBC"]},
  {"id": "XOM-2026-03-02", "ticker": "XOM", "company": "Exxon Mobil Corporation", "sector": "Energy", "type": "macro", "date": "2026-03-02", "headline": "Iran conflict puts Strait of Hormuz oil shipments at risk", "summary": "U.S. and Israeli strikes on Iran prompted retaliation against Gulf infrastructure and ships near the Strait of Hormuz, a passage for roughly a fifth of the world's oil. {Co} is one of the largest publicly listed oil producers.", "prior1m": 11.45, "actual": 1.13, "sp500": 0.04, "explanation": "Exxon Mobil rose 1.13% with the S&P 500 flat (+0.04%). Brent jumped as much as 10-13% intraday and the stock opened up 4-5%, but the gain faded, likely because shares had already risen 2.67% the prior session and sat at record highs, so much supply-risk premium was priced in.", "vol": 1.67, "n1": -1.55, "n5": -2.45, "sec": 2.0, "src": ["Motley Fool"]},
];

/* ----------------------------- constants ----------------------------- */
const EPOCH = "2026-11-29"; // Tickle #1
const ROUNDS = 5;
const MAX_ROUND = 5000;
const BASE_PTS = 4500;
const DIR_PTS = 500;
const MAX_DAILY = ROUNDS * MAX_ROUND;
const S_MIN = -15;
const S_MAX = 15;
const S_STEP = 0.1;
const MINUS = "−";
const PRESETS = [
  { label: "Big drop", v: -5 },
  { label: "Small drop", v: -2 },
  { label: "Flat", v: 0 },
  { label: "Small rise", v: 2 },
  { label: "Big rise", v: 5 },
];
const TYPE_LABEL = { earnings: "Earnings", ma: "M&A", fda: "FDA", product: "Product", macro: "Macro", other: "News" };
const HINT_COST = 300;
const VOL_REF = 1.8; // median daily swing of the dataset (%); accuracy is scored relative to each stock's own swing
const SECTOR_ETF = { Technology: "XLK", "Communication Services": "XLC", "Consumer Discretionary": "XLY", "Consumer Staples": "XLP", Healthcare: "XLV", Financials: "XLF", Energy: "XLE", Industrials: "XLI" };
const BANDS = [0, 1, 2, 4];
const K_PREFS = "tickle:prefs:v1";
const K_HIST = "tickle:history:v1";
const K_ARCH = "tickle:archive:v1";
const K_DAILY = (d) => "tickle:daily:" + d;
const K_ARCHDAY = (d) => "tickle:arch:" + d;

const EVENT_BY_ID = {};
EVENTS.forEach((e) => { EVENT_BY_ID[e.id] = e; });
const TICKERS = (() => {
  const m = {};
  EVENTS.forEach((e) => {
    if (!m[e.ticker]) m[e.ticker] = { ticker: e.ticker, company: e.company, short: SHORT[e.ticker] || e.company, sector: e.sector, count: 0 };
    m[e.ticker].count++;
  });
  return Object.values(m).sort((a, b) => a.ticker.localeCompare(b.ticker));
})();

/* ------------------------------- utils ------------------------------- */
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round1 = (v) => Math.round(v * 10) / 10;
const fmtInt = (n) => Math.round(n).toLocaleString("en-US");

function fmtPct(v, d = 1) {
  const r = Number(v.toFixed(d));
  if (r === 0) return (0).toFixed(d) + "%";
  return (r > 0 ? "+" : MINUS) + Math.abs(r).toFixed(d) + "%";
}
function fmtPts(v, d = 2) {
  const r = Number(v.toFixed(d));
  if (r === 0) return (0).toFixed(d);
  return (r > 0 ? "+" : MINUS) + Math.abs(r).toFixed(d);
}
const dirClass = (v) => (v > 0 ? "up" : v < 0 ? "down" : "flat");

function fillTokens(s, ev, hard) {
  const name = ev.name || SHORT[ev.ticker] || ev.company;
  return s.replace(/\{Co\}/g, hard ? "The company" : name).replace(/\{co\}/g, hard ? "the company" : name);
}

// scoring ------------------------------------------------------------
function directionCorrect(g, a) {
  return (g > 0 && a > 0) || (g < 0 && a < 0) || (Math.abs(g) <= 0.5 && Math.abs(a) <= 0.5);
}
// The accuracy curve is scaled to the stock's own typical daily swing (vol, in %), so a 2-point miss costs
// more on a calm stock than on a wild one. A stock with the dataset's median swing keeps the original scale of 4.
const accScale = (vol) => clamp(4 * Math.pow((vol > 0 ? vol : VOL_REF) / VOL_REF, 0.75), 2.2, 7);
function scoreGuess(g, a, vol, hint) {
  const scale = accScale(vol);
  const base = Math.round(BASE_PTS * Math.exp(-Math.abs(g - a) / scale));
  const dir = directionCorrect(g, a);
  const gross = base + (dir ? DIR_PTS : 0);
  const penalty = hint ? Math.min(HINT_COST, gross) : 0;
  return { base, dir, scale, penalty, total: gross - penalty };
}
// band hit test on rounded hundredths so 0.1-step guesses never fall victim to floating-point error
const inBand = (guess, actual, band) => Math.round(Math.abs(guess - actual) * 100) <= Math.round(band * 100);
const tierOf = (p) => (p >= 4000 ? "g" : p >= 2000 ? "y" : "r");
const TIER_EMOJI = { g: "🟩", y: "🟨", r: "🟥" };
const TIER_EMOJI_CB = { g: "🟦", y: "⬜", r: "🟧" }; // colorblind-friendly set
const CbCtx = React.createContext(false);
const emojiFor = (tier, cb) => (cb ? TIER_EMOJI_CB : TIER_EMOJI)[tier];
function Sq({ points }) { const cb = useContext(CbCtx); return <>{emojiFor(tierOf(points), cb)}</>; }

// dates --------------------------------------------------------------
const pad2 = (n) => String(n).padStart(2, "0");
const localKey = (d = new Date()) => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
// The daily game follows the US market's clock (New York), so everyone worldwide gets the same game on the same date.
const NY_FMT = (() => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }); } catch (e) { return null; } })();
function nyKey(d = new Date()) {
  if (NY_FMT) {
    try {
      const parts = NY_FMT.formatToParts(d);
      const g = (t) => parts.find((x) => x.type === t).value;
      return g("year") + "-" + g("month") + "-" + g("day");
    } catch (e) { /* fall back */ }
  }
  return localKey(d);
}
function msToNextDay(now = new Date()) {
  const k = nyKey(now);
  let lo = 0, hi = 26 * 3600 * 1000; // the date key changes somewhere inside the next 26 hours
  while (hi - lo > 500) { const mid = Math.floor((lo + hi) / 2); if (nyKey(new Date(now.getTime() + mid)) === k) lo = mid; else hi = mid; }
  return hi;
}
const dayIdx = (key) => { const [y, m, d] = key.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
const keyFromIdx = (i) => new Date(i * 86400000).toISOString().slice(0, 10);
const dayNumber = (key) => dayIdx(key) - dayIdx(EPOCH) + 1;
const tickleNo = (key) => Math.max(1, dayNumber(key));
function longDate(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" });
}
function tinyDate(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}
function shortDate(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

// seeded randomness (date as seed) -----------------------------------
function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
}
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rngFrom = (s) => mulberry32(xmur3(s)());
function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* Daily deal: the dataset is shuffled once per "cycle" (seeded by the cycle number),
   then dealt into hands of 5 (preferring distinct tickers and dates). Each date maps to one
   hand, so everyone gets the same game and no event repeats within a cycle. */
function dealDay(dateKey) {
  const n = dayNumber(dateKey) - 1;
  const K = Math.max(1, Math.floor(EVENTS.length / ROUNDS));
  const cycle = Math.floor(n / K);
  const slot = ((n % K) + K) % K;
  let pool = shuffle(EVENTS.map((e) => e.id), rngFrom("tickle-cycle-" + cycle));
  let hand = [];
  for (let h = 0; h <= slot; h++) {
    hand = [];
    const seen = new Set(), seenDates = new Set();
    for (const id of pool) {
      if (hand.length >= ROUNDS) break;
      const ev = EVENT_BY_ID[id];
      if (!seen.has(ev.ticker) && !seenDates.has(ev.date)) { hand.push(id); seen.add(ev.ticker); seenDates.add(ev.date); }
    }
    for (const id of pool) { if (hand.length >= ROUNDS) break; if (!hand.includes(id)) hand.push(id); }
    pool = pool.filter((id) => !hand.includes(id));
  }
  return hand;
}

// stats (derived from history, so recording a day is idempotent) ------
function computeStats(history, todayKey) {
  const dates = Object.keys(history).sort();
  const scores = dates.map((d) => history[d].score);
  const played = dates.length;
  const dist = [0, 0, 0, 0, 0];
  scores.forEach((s) => { dist[Math.min(4, Math.floor(s / 5000))]++; });
  let best = 0, run = 0, prev = null;
  dates.forEach((d) => {
    const i = dayIdx(d);
    run = prev !== null && i - prev === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = i;
  });
  let cur = 0;
  let c = dayIdx(todayKey);
  if (!history[todayKey]) c -= 1;
  while (history[keyFromIdx(c)]) { cur++; c--; }
  return {
    played,
    current: cur,
    best,
    bestScore: played ? Math.max(...scores) : 0,
    avg: played ? Math.round(scores.reduce((a, b) => a + b, 0) / played) : 0,
    dist,
  };
}

// persistent storage: Claude artifact storage -> localStorage -> memory ----
const MEM = {};
const store = {
  async get(key) {
    if (typeof window !== "undefined" && window.storage && window.storage.get) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const r = await window.storage.get(key);
          if (r && r.value != null) return JSON.parse(r.value);
          break;
        } catch (e) { /* missing key or transient failure: retry once, then fall through */ }
      }
    }
    try { const v = window.localStorage.getItem(key); if (v != null) return JSON.parse(v); } catch (e) { /* ignore */ }
    return MEM[key] !== undefined ? JSON.parse(MEM[key]) : null;
  },
  async set(key, val) {
    const s = JSON.stringify(val);
    MEM[key] = s; // session-long safety net
    try { window.localStorage.setItem(key, s); } catch (e) { /* unavailable in sandboxed frames */ }
    try { if (window.storage && window.storage.set) await window.storage.set(key, s); } catch (e) { /* mirrors above keep it for this session */ }
  },
};

async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; }
  } catch (e) { /* fall back */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch (e) { return false; }
}

function shareText(entry, cb, kind) {
  const sq = entry.results.map((r) => emojiFor(tierOf(r.points), cb)).join("");
  const hard = entry.results.every((r) => r.hard) ? " · Hard" : "";
  return "Tickle #" + entry.num + (kind === "archive" ? " (archive)" : "") + " · " + fmtInt(entry.score) + "/" + fmtInt(MAX_DAILY) + " " + sq + hard;
}

// feedback: what your guesses say about your instincts ------------------
const rowsOf = (results) => results.map((res) => ({ res, ev: EVENT_BY_ID[res.id] })).filter((r) => r.ev);
function review(rows) {
  const n = rows.length;
  if (!n) return null;
  const sum = (f) => rows.reduce((t, r) => t + f(r), 0);
  const hit = (r) => (typeof r.res.dir === "boolean" ? r.res.dir : directionCorrect(r.res.guess, r.ev.actual));
  const byType = {};
  rows.forEach((r) => {
    const o = byType[r.ev.type] || (byType[r.ev.type] = { n: 0, pts: 0, dir: 0 });
    o.n++; o.pts += r.res.points; if (hit(r)) o.dir++;
  });
  const sorted = rows.slice().sort((a, b) => a.res.points - b.res.points);
  return {
    n,
    avgPts: sum((r) => r.res.points) / n,
    dirHits: rows.filter(hit).length,
    bias: sum((r) => r.res.guess - r.ev.actual) / n,
    avgG: sum((r) => Math.abs(r.res.guess)) / n,
    avgA: sum((r) => Math.abs(r.ev.actual)) / n,
    byType,
    worst: sorted[0],
    best: sorted[n - 1],
  };
}
function reviewNotes(rv, soft) {
  if (!rv) return [];
  const out = [];
  const enough = rv.n >= (soft ? 3 : 8);
  if (rv.bias >= 0.8) out.push("You lean bullish: your guesses ran " + rv.bias.toFixed(1) + " pts above the real moves on average.");
  else if (rv.bias <= -0.8) out.push("You lean bearish: your guesses ran " + Math.abs(rv.bias).toFixed(1) + " pts below the real moves on average.");
  if (rv.avgA > 0.5 && rv.avgG < rv.avgA * 0.6) out.push("You guess small. Real moves averaged \u00b1" + rv.avgA.toFixed(1) + "% against your \u00b1" + rv.avgG.toFixed(1) + "%. Big headlines usually mean big swings.");
  else if (rv.avgA > 0.5 && rv.avgG > rv.avgA * 1.6) out.push("You guess big. Real moves averaged \u00b1" + rv.avgA.toFixed(1) + "% against your \u00b1" + rv.avgG.toFixed(1) + "%. Many headlines are already priced in.");
  if (!soft) {
    const types = Object.keys(rv.byType).filter((t) => rv.byType[t].n >= 3).sort((a, b) => rv.byType[b].pts / rv.byType[b].n - rv.byType[a].pts / rv.byType[a].n);
    if (types.length >= 2) {
      const f = types[0], l = types[types.length - 1];
      out.push("Strongest on " + TYPE_LABEL[f] + " events (avg " + fmtInt(rv.byType[f].pts / rv.byType[f].n) + "), weakest on " + TYPE_LABEL[l] + " (avg " + fmtInt(rv.byType[l].pts / rv.byType[l].n) + ").");
    }
  }
  if (!out.length) out.push(enough ? "No strong bias in your guesses. Keep it up." : "Play a few more rounds and patterns will show up here.");
  return out;
}

/* ------------------------------- hooks ------------------------------- */
function useCountUp(target, ms = 800) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || target === 0) { setV(target); return; }
    let raf, t0;
    const step = (t) => {
      if (t0 === undefined) t0 = t;
      const p = Math.min(1, (t - t0) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

function useSystemDark() {
  const [dark, setDark] = useState(() => typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)").matches : false);
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const fn = (e) => setDark(e.matches);
    if (mq.addEventListener) mq.addEventListener("change", fn); else mq.addListener(fn);
    return () => { if (mq.removeEventListener) mq.removeEventListener("change", fn); else mq.removeListener(fn); };
  }, []);
  return dark;
}

/* ------------------------------- icons ------------------------------- */
const Ico = ({ d, children, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d ? <path d={d} /> : children}
  </svg>
);
const IcoBack = () => <Ico d="M15 18l-6-6 6-6" />;
const IcoClose = () => <Ico d="M18 6L6 18M6 6l12 12" />;
const IcoHelp = () => (<Ico><circle cx="12" cy="12" r="9.5" /><path d="M9.5 9.5a2.6 2.6 0 015 .9c0 1.7-2.5 2.2-2.5 3.8" /><path d="M12 17.5v.01" /></Ico>);
const IcoStats = () => (<Ico><path d="M5 20V10M12 20V4M19 20v-7" /></Ico>);
const IcoGear = () => (<Ico><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></Ico>);

/* ---------------------------- small pieces ---------------------------- */
function Modal({ title, onClose, children }) {
  const closeRef = useRef(null);
  const boxRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const prev = document.activeElement;
    if (closeRef.current) closeRef.current.focus();
    const fn = (e) => {
      if (e.key === "Escape") { onCloseRef.current(); return; }
      if (e.key !== "Tab" || !boxRef.current) return;
      const els = boxRef.current.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
      if (!els.length) return;
      const first = els[0], last = els[els.length - 1], a = document.activeElement;
      const inside = boxRef.current.contains(a);
      if (e.shiftKey && (a === first || !inside)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (a === last || !inside)) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", fn);
    return () => {
      window.removeEventListener("keydown", fn);
      if (prev && prev.focus && document.contains(prev)) prev.focus();
    };
  }, []);
  return (
    <div className="tk-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="tk-modal" role="dialog" aria-modal="true" aria-label={title} ref={boxRef}>
        <div className="tk-modal-head">
          <h2>{title}</h2>
          <button ref={closeRef} className="tk-icon" onClick={onClose} aria-label="Close"><IcoClose /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Seg({ value, options, onChange, label }) {
  return (
    <div className="tk-seg" role="group" aria-label={label}>
      {options.map(([v, l]) => (
        <button key={String(v)} aria-pressed={value === v} className={"tk-seg-b" + (value === v ? " on" : "")} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  );
}

function HelpModal({ onClose }) {
  const cb = useContext(CbCtx);
  return (
    <Modal title="How to play" onClose={onClose}>
      <ol className="tk-help">
        <li><b>Read the news.</b> Each round shows a real market event, the stock&rsquo;s 1-month trend and typical daily swing, sometimes the analyst consensus, and a hidden date.</li>
        <li><b>Predict the move.</b> Guess the stock&rsquo;s % change from the prior close to that day&rsquo;s close. Tap a preset, then fine-tune with the slider ({MINUS}15% to +15%).</li>
        <li><b>Score up to 5,000.</b> Accuracy is worth up to 4,500, scaled to the stock&rsquo;s own daily swing (a 2-point miss costs more on a calm stock than a wild one), plus 500 for calling the direction. Both moves within &plusmn;0.5% count as flat, so that is a correct direction call too.</li>
        <li><b>Stuck?</b> A hint shows how the sector moved that day for {HINT_COST} points.</li>
      </ol>
      <p className="tk-p"><b>Daily</b> is 5 rounds, the same for everyone (the date follows New York time), one play per day. Missed one? The <b>archive</b> lets you play past days without touching your streak. <b>Practice</b> lets you pick a stock and play unlimited rounds with an optional confidence band. <b>Hard mode</b> hides the company name and ticker.</p>
      <div className="tk-legend">
        <span>{emojiFor("g", cb)} 4,000+</span><span>{emojiFor("y", cb)} 2,000&ndash;3,999</span><span>{emojiFor("r", cb)} under 2,000</span>
      </div>
      <p className="tk-fine">For learning only, not financial advice.</p>
    </Modal>
  );
}

const BUCKETS = ["0–5k", "5–10k", "10–15k", "15–20k", "20k+"];
function StatsModal({ stats, highlight, rows, archiveCount, onClose }) {
  const max = Math.max(1, ...stats.dist);
  const rv = review(rows);
  const types = rv ? Object.keys(rv.byType).sort((a, b) => rv.byType[b].n - rv.byType[a].n) : [];
  return (
    <Modal title="Statistics" onClose={onClose}>
      <div className="tk-statgrid">
        {[["Played", stats.played], ["Streak", stats.current], ["Best streak", stats.best], ["Best score", fmtInt(stats.bestScore)]].map(([l, v]) => (
          <div key={l} className="tk-stat"><div className="tk-stat-n">{v}</div><div className="tk-stat-l">{l}</div></div>
        ))}
      </div>
      <h3 className="tk-sub">Score distribution{stats.played ? <span className="tk-muted"> &middot; avg {fmtInt(stats.avg)}</span> : null}</h3>
      {stats.played === 0 ? <p className="tk-muted tk-p">Finish your first daily game to start the chart.</p> : (
        <div className="tk-dist">
          {stats.dist.map((n, i) => (
            <div className="tk-dist-row" key={i}>
              <span className="tk-dist-l">{BUCKETS[i]}</span>
              <div className="tk-dist-bar"><div className={"tk-dist-fill" + (highlight === i ? " hl" : "") + (n ? "" : " zero")} style={{ width: Math.max(9, (n / max) * 100) + "%" }}>{n}</div></div>
            </div>
          ))}
        </div>
      )}
      <h3 className="tk-sub">Your reads{rv ? <span className="tk-muted"> &middot; {rv.n} rounds</span> : null}</h3>
      {!rv ? <p className="tk-muted tk-p">Finish a game to see how your instincts hold up by event type.</p> : (
        <>
          <div className="tk-reads" role="table" aria-label="Results by event type">
            <div className="tk-read-row head" role="row"><span role="columnheader">Type</span><span role="columnheader">Rounds</span><span role="columnheader">Avg pts</span><span role="columnheader">Direction</span></div>
            {types.map((t) => {
              const o = rv.byType[t];
              return (
                <div className="tk-read-row" role="row" key={t}>
                  <span role="cell">{TYPE_LABEL[t] || t}</span>
                  <span className="tk-mono" role="cell">{o.n}</span>
                  <span className="tk-mono" role="cell">{fmtInt(o.pts / o.n)}</span>
                  <span className="tk-mono" role="cell">{Math.round((o.dir / o.n) * 100)}%</span>
                </div>
              );
            })}
          </div>
          <ul className="tk-notes">{reviewNotes(rv, false).map((t, i) => <li key={i}>{t}</li>)}</ul>
        </>
      )}
      {archiveCount ? <p className="tk-fine">Includes {archiveCount} archive game{archiveCount === 1 ? "" : "s"}. Archive games never count toward streaks or the played total.</p> : null}
    </Modal>
  );
}

function SettingsModal({ prefs, onPrefs, lockHard, onClose }) {
  return (
    <Modal title="Settings" onClose={onClose}>
      <div className="tk-set">
        <div className="tk-set-row">
          <div className="tk-switch-txt"><b>Theme</b><small>Auto follows your device.</small></div>
          <Seg label="Theme" value={prefs.theme} options={[["system", "Auto"], ["light", "Light"], ["dark", "Dark"]]} onChange={(v) => onPrefs({ ...prefs, theme: v })} />
        </div>
        <Switch checked={!!prefs.cb} onChange={(v) => onPrefs({ ...prefs, cb: v })} label="Colorblind-friendly colors" hint="Blue and orange instead of green and red, with matching share squares." />
        {lockHard ? (
          <div className="tk-set-row"><div className="tk-switch-txt"><b>Hard mode is {prefs.hard ? "on" : "off"}</b><small>It can&rsquo;t change in the middle of a daily or archive game. Switch it between games.</small></div></div>
        ) : (
          <Switch checked={!!prefs.hard} onChange={(v) => onPrefs({ ...prefs, hard: v })} label="Hard mode" hint="Hide the company name and ticker. Sector only." />
        )}
      </div>
    </Modal>
  );
}

function Countdown() {
  const [left, setLeft] = useState("");
  useEffect(() => {
    const tick = () => {
      const s = Math.max(0, Math.floor(msToNextDay() / 1000));
      setLeft(pad2(Math.floor(s / 3600)) + ":" + pad2(Math.floor((s % 3600) / 60)) + ":" + pad2(s % 60));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tk-mono">{left}</span>;
}

function Switch({ checked, onChange, label, hint }) {
  return (
    <button className="tk-switch" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
      <span className="tk-switch-txt"><b>{label}</b><small>{hint}</small></span>
      <span className={"tk-sw" + (checked ? " on" : "")}><span className="tk-sw-dot" /></span>
    </button>
  );
}

/* ------------------------------- header ------------------------------ */
function Header({ onHome, onHelp, onStats, onSettings }) {
  return (
    <header className="tk-head">
      <button className="tk-logo" onClick={onHome} aria-label="Tickle home">tickle<span className="tk-cursor">_</span></button>
      <div className="tk-head-r">
        <button className="tk-icon" onClick={onHelp} aria-label="How to play"><IcoHelp /></button>
        <button className="tk-icon" onClick={onStats} aria-label="Statistics"><IcoStats /></button>
        <button className="tk-icon" onClick={onSettings} aria-label="Settings"><IcoGear /></button>
      </div>
    </header>
  );
}

/* -------------------------------- home ------------------------------- */
function Home({ today, daily, entry, hard, onHard, onDaily, onPractice, onResults, history, archive, onArchive }) {
  const [showAll, setShowAll] = useState(false);
  const num = tickleNo(today);
  const started = daily && daily.results.length > 0;
  const done = !!entry;
  const past = useMemo(() => {
    const out = [];
    for (let i = dayIdx(today) - 1; i >= dayIdx(EPOCH); i--) out.push(keyFromIdx(i));
    return out;
  }, [today]);
  const shown = showAll ? past : past.slice(0, 7);
  return (
    <main className="tk-main">
      <p className="tk-tag">Guess how news moves stocks.</p>

      <section className="tk-card">
        <div className="tk-kicker">&gt; daily</div>
        <div className="tk-daily-row">
          <div>
            <div className="tk-daily-num">Tickle #{num}</div>
            <div className="tk-muted">{shortDate(today)}</div>
          </div>
          <div className="tk-daily-meta tk-mono">{ROUNDS} rounds<br />{fmtInt(MAX_DAILY)} pts</div>
        </div>
        {done ? (
          <>
            <div className="tk-done">
              <div className="tk-done-score tk-mono">{fmtInt(entry.score)}<small> / {fmtInt(MAX_DAILY)}</small></div>
              <div className="tk-squares">{entry.results.map((r, i) => <span key={i}><Sq points={r.points} /></span>)}</div>
            </div>
            <button className="tk-btn primary" onClick={onResults}>{daily && daily.done && daily.revealed ? "See round " + ROUNDS + " result" : "View results & share"}</button>
            <div className="tk-next">Next Tickle in <Countdown /> <span className="tk-muted">(midnight ET)</span></div>
          </>
        ) : (
          <>
            <button className="tk-btn primary" onClick={onDaily}>{started ? "Resume · round " + Math.min(ROUNDS, daily.results.length + (daily.revealed ? 0 : 1)) + " of " + ROUNDS : "Play today’s Tickle"}</button>
            <div className="tk-next">Same five events for everyone. New game at midnight ET.</div>
          </>
        )}
      </section>

      <Switch checked={hard} onChange={onHard} label="Hard mode" hint="Hide the company name and ticker. Sector only." />

      {past.length ? (
        <section className="tk-card" id="tk-archive">
          <div className="tk-kicker">&gt; archive</div>
          <p className="tk-p tk-tight">Missed a day? Play it now. Archive games never touch your streak or stats total.</p>
          <div className="tk-arch">
            {shown.map((d) => {
              const rec = history[d] || archive[d];
              return (
                <button key={d} className="tk-arch-row" onClick={() => onArchive(d)}>
                  <span className="tk-mono tk-arch-n">#{dayNumber(d)}</span>
                  <span className="tk-arch-d">{tinyDate(d)}</span>
                  <span className="tk-arch-s tk-mono">
                    {rec && Array.isArray(rec.results) ? <>{rec.results.map((r, i) => <Sq key={i} points={r.points} />)} <b>{fmtInt(rec.score)}</b></> : <em>Play</em>}
                  </span>
                </button>
              );
            })}
          </div>
          {past.length > 7 ? <button className="tk-btn ghost small" onClick={() => setShowAll(!showAll)}>{showAll ? "Show fewer" : "Show all " + past.length + " days"}</button> : null}
        </section>
      ) : null}

      <section className="tk-card" id="tk-practice">
        <div className="tk-kicker">&gt; practice</div>
        <p className="tk-p tk-tight">Pick a stock and play its events, no limit. Doesn&rsquo;t affect your daily stats.</p>
        <div className="tk-grid">
          {TICKERS.map((t) => (
            <button key={t.ticker} className="tk-tile" onClick={() => onPractice(t.ticker)}>
              <span className="tk-tile-t tk-mono">{t.ticker}</span>
              <span className="tk-tile-c">{t.short}</span>
              <span className="tk-tile-n tk-mono">{t.count} events</span>
            </button>
          ))}
          <button className="tk-tile all" onClick={() => onPractice(null)}>
            <span className="tk-tile-t tk-mono">ALL</span>
            <span className="tk-tile-c">Shuffle everything</span>
            <span className="tk-tile-n tk-mono">{EVENTS.length} events</span>
          </button>
        </div>
      </section>
    </main>
  );
}

/* ------------------------------ event card --------------------------- */
function EventCard({ ev, hard, revealed, headRef }) {
  const masked = hard && !revealed;
  const trend = Number(ev.prior1m.toFixed(1));
  const vol = ev.vol > 0 ? ev.vol : VOL_REF;
  return (
    <section className="tk-card tk-event">
      <div className="tk-ev-top">
        <div className="tk-ev-id">
          <span className={"tk-ev-ticker tk-mono" + (masked ? " masked" : "")}>{masked ? "••••" : ev.ticker}</span>
          <span className="tk-ev-co">{masked ? "Company hidden" : ev.company}</span>
        </div>
        <div className="tk-chips">
          <span className="tk-chip">{ev.sector}</span>
          <span className="tk-chip alt">{TYPE_LABEL[ev.type] || "News"}</span>
        </div>
      </div>
      <h1 className="tk-headline" tabIndex={-1} ref={headRef}>{fillTokens(ev.headline, ev, masked)}</h1>
      <p className="tk-summary">{fillTokens(ev.summary, ev, masked)}</p>
      {ev.exp ? <div className="tk-exp"><span className="tk-fact-l">Consensus</span><span className="tk-mono">{ev.exp}</span></div> : null}
      <div className="tk-facts">
        <div>
          <div className="tk-fact-l">1-month trend</div>
          <div className={"tk-fact-v tk-mono " + dirClass(trend)}>{trend > 0 ? "▲" : trend < 0 ? "▼" : "▬"} {fmtPct(trend, 1)}</div>
        </div>
        <div>
          <div className="tk-fact-l">Typical day</div>
          <div className="tk-fact-v tk-mono" title="Typical daily swing over the prior three months">&plusmn;{vol.toFixed(1)}%</div>
        </div>
        <div className="span2">
          <div className="tk-fact-l">Date</div>
          <div className={"tk-fact-v tk-mono" + (revealed ? " sm" : "")}>{revealed ? longDate(ev.date) : <span className="tk-redact" role="img" aria-label="hidden until reveal">{"████-██-██"}</span>}</div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ guess panel -------------------------- */
function GuessPanel({ ev, mode, onLock, hint, onHint, band, onBand }) {
  const [v, setV] = useState(0);
  const set = (x) => setV(clamp(round1(x), S_MIN, S_MAX));
  const frac = (x) => (clamp(x, S_MIN, S_MAX) - S_MIN) / (S_MAX - S_MIN);
  const zero = frac(0), cur = frac(v);
  const cls = dirClass(v);
  const ticks = [-15, -10, -5, 0, 5, 10, 15];
  const bandLo = frac(v - band), bandHi = frac(v + band);
  const etf = SECTOR_ETF[ev.sector];
  const hintRef = useRef(null);
  const hintSeen = useRef(hint);
  useEffect(() => {
    if (hint && !hintSeen.current && hintRef.current) hintRef.current.focus();
    hintSeen.current = hint;
  }, [hint]);
  const hintText = typeof ev.sec === "number" && etf
    ? "The " + ev.sector + " sector ETF (" + etf + ") moved " + fmtPct(ev.sec, 2) + " that day."
    : "The S&P 500 moved " + fmtPct(ev.sp500, 2) + " that day.";
  return (
    <section className="tk-card tk-guess" style={{ "--c": v > 0 ? "var(--up)" : v < 0 ? "var(--down)" : "var(--muted)" }}>
      <div className="tk-fact-l center">Your guess &middot; prior close to close</div>
      <div className={"tk-big tk-mono " + cls}>{fmtPct(v, 1)}</div>
      <div className="tk-presets">
        {PRESETS.map((p) => (
          <button key={p.label} className={"tk-preset" + (Math.abs(v - p.v) < 0.001 ? " on" : "") + " " + dirClass(p.v)} aria-pressed={Math.abs(v - p.v) < 0.001} onClick={() => set(p.v)}>
            <span className="tk-preset-v tk-mono">{fmtPct(p.v, 0)}</span>
            <span className="tk-preset-l">{p.label}</span>
          </button>
        ))}
      </div>
      <div className="tk-sliderrow">
        <button className="tk-step" onClick={() => set(v - S_STEP)} aria-label="Decrease by 0.1" disabled={v <= S_MIN}>{MINUS}</button>
        <div className="tk-slider">
          <div className="tk-track">
            {band > 0 ? <div className="tk-bandfill" style={{ left: bandLo * 100 + "%", width: (bandHi - bandLo) * 100 + "%" }} /> : null}
            <div className="tk-fill" style={{ left: Math.min(zero, cur) * 100 + "%", width: Math.abs(cur - zero) * 100 + "%" }} />
            <div className="tk-zero" style={{ left: zero * 100 + "%" }} />
          </div>
          <input
            className="tk-range" type="range" min={S_MIN} max={S_MAX} step={S_STEP} value={v}
            onChange={(e) => set(parseFloat(e.target.value))}
            aria-label="Predicted percent change" aria-valuetext={fmtPct(v, 1)}
          />
        </div>
        <button className="tk-step" onClick={() => set(v + S_STEP)} aria-label="Increase by 0.1" disabled={v >= S_MAX}>+</button>
      </div>
      <div className="tk-ticks" aria-hidden="true">
        {ticks.map((t) => <span key={t} className={"tk-mono" + (Math.abs(t) === 10 ? " minor" : "")} style={{ left: frac(t) * 100 + "%" }}>{t > 0 ? "+" + t : t < 0 ? MINUS + Math.abs(t) : "0"}</span>)}
      </div>
      {mode === "practice" ? (
        <div className="tk-bandrow">
          <div className="tk-switch-txt"><b>Confidence band</b><small>{band > 0 ? "Band: " + fmtPct(v - band, 1) + " to " + fmtPct(v + band, 1) + ". Will the real move land inside? Points are unchanged." : "Optional. Test how well calibrated you are."}</small></div>
          <Seg label="Confidence band" value={band} options={BANDS.map((b) => [b, b ? "±" + b : "Off"])} onChange={onBand} />
        </div>
      ) : null}
      <div ref={hintRef} className={"tk-hintbox" + (hint ? " on" : "")} role="status" aria-live="polite" tabIndex={-1}>
        {hint ? <><span className="tk-fact-l">Hint &middot; &minus;{HINT_COST} pts</span>{hintText}</> : null}
      </div>
      {hint ? null : <button className="tk-btn ghost small" onClick={onHint}>Need a nudge? Show the sector move ({MINUS}{HINT_COST} pts)</button>}
      <button className="tk-btn primary lock" onClick={() => onLock(v)}>Lock in {fmtPct(v, 1)}</button>
    </section>
  );
}

/* ------------------------------ number line -------------------------- */
function NumberLine({ guess, actual, sp, tier, band }) {
  const [shown, setShown] = useState(false);
  useEffect(() => { const t = setTimeout(() => setShown(true), 60); return () => clearTimeout(t); }, []);
  const pos = (x) => ((clamp(x, S_MIN, S_MAX) - S_MIN) / (S_MAX - S_MIN)) * 100;
  const gp = pos(guess), ap = pos(actual), spp = pos(sp);
  const ap2 = shown ? ap : gp;
  const lo = Math.min(gp, ap2), hi = Math.max(gp, ap2);
  const ticks = [-15, -10, -5, 0, 5, 10, 15];
  const bLo = pos(guess - band), bHi = pos(guess + band);
  return (
    <div className="tk-nl" role="img" aria-label={"Number line. Your guess " + fmtPct(guess, 1) + ", actual " + fmtPct(actual, 2) + ", S&P 500 " + fmtPct(sp, 2)}>
      <div className="tk-nl-top">
        <div className="tk-nl-pill guess" style={{ left: gp + "%", transform: "translateX(-" + gp + "%)" }}>YOU {fmtPct(guess, 1)}</div>
        <div className="tk-nl-caret pt-g" style={{ left: gp + "%" }} />
      </div>
      <div className="tk-nl-line">
        <div className="tk-nl-axis" />
        {band > 0 ? <div className="tk-nl-band" style={{ left: bLo + "%", width: bHi - bLo + "%" }} /> : null}
        {ticks.map((t) => <i key={t} className={"tk-nl-tick" + (t === 0 ? " zero" : "")} style={{ left: pos(t) + "%" }} />)}
        <div className={"tk-nl-bar " + tier} style={{ left: lo + "%", width: hi - lo + "%" }} />
        <div className="tk-nl-dot guess" style={{ left: gp + "%" }} />
        <div className={"tk-nl-dot actual " + dirClass(actual)} style={{ left: ap2 + "%" }} />
        <div className="tk-nl-sp" style={{ left: spp + "%" }} title="S&P 500" />
      </div>
      <div className="tk-nl-labels" aria-hidden="true">
        {ticks.map((t) => <span key={t} className="tk-mono" style={{ left: pos(t) + "%" }}>{t > 0 ? "+" + t : t < 0 ? MINUS + Math.abs(t) : "0"}</span>)}
      </div>
      <div className="tk-nl-bottom">
        <div className={"tk-nl-caret pt-a " + dirClass(actual)} style={{ left: ap2 + "%" }} />
        <div className={"tk-nl-pill actual " + dirClass(actual)} style={{ left: ap2 + "%", transform: "translateX(-" + ap2 + "%)" }}>ACTUAL {fmtPct(actual, 2)}</div>
      </div>
      <div className="tk-nl-legend"><span><i className="lg guess" /> your guess</span><span><i className="lg actual" /> actual</span><span><i className="lg sp" /> S&amp;P 500</span>{band > 0 ? <span><i className="lg band" /> your band</span> : null}</div>
    </div>
  );
}

/* -------------------------------- reveal ----------------------------- */
function followUp(ev) {
  if (typeof ev.n5 !== "number") return "";
  const a = ev.actual;
  if (Math.abs(a) < 1) return "A small move, so there was little to follow through.";
  const r = (ev.n5 * Math.sign(a)) / Math.abs(a);
  if (r >= 0.3) return "The move kept going over the following week.";
  if (r <= -0.3) return "Part of the move reversed over the following week.";
  return "The move mostly held over the following week.";
}

function Reveal({ ev, res, isLast, bandStats, onNext }) {
  const pts = useCountUp(res.points, 900);
  const tier = tierOf(res.points);
  const cb = useContext(CbCtx);
  const miss = Math.abs(res.guess - ev.actual);
  const rel = ev.actual - ev.sp500;
  const vol = ev.vol > 0 ? ev.vol : VOL_REF;
  const inside = res.band > 0 ? inBand(res.guess, ev.actual, res.band) : null;
  return (
    <>
      <section className="tk-card tk-reveal">
        <NumberLine guess={res.guess} actual={ev.actual} sp={ev.sp500} tier={tier} band={res.band || 0} />
        <div className="tk-trio">
          <div><div className="tk-fact-l">You</div><div className="tk-trio-v tk-mono">{fmtPct(res.guess, 1)}</div></div>
          <div><div className="tk-fact-l">Actual</div><div className={"tk-trio-v tk-mono " + dirClass(ev.actual)}>{fmtPct(ev.actual, 2)}</div></div>
          <div><div className="tk-fact-l">Off by</div><div className="tk-trio-v tk-mono">{miss.toFixed(2)}</div></div>
        </div>
        <div className="tk-sp">
          <span>S&amp;P 500 that day <b className={"tk-mono " + dirClass(ev.sp500)}>{fmtPct(ev.sp500, 2)}</b></span>
          <span className="tk-muted">vs market <b className={"tk-mono " + dirClass(rel)}>{fmtPts(rel)} pts</b></span>
        </div>
        {inside !== null ? (
          <div className={"tk-bandres " + (inside ? "in" : "out")}>
            Band &plusmn;{res.band}: <b>{inside ? "inside ✓" : "outside ✗"}</b>
            {bandStats && bandStats.n > 1 ? <span className="tk-muted"> &middot; {bandStats.hit} of {bandStats.n} bands hit this session</span> : null}
          </div>
        ) : null}
        <p className="tk-why"><span className="tk-fact-l">Why it moved</span>{ev.explanation}</p>
        {typeof ev.n1 === "number" && typeof ev.n5 === "number" ? (
          <div className="tk-after">
            <span className="tk-fact-l">What happened next</span>
            <div className="tk-after-row">
              <span>Next day <b className={"tk-mono " + dirClass(ev.n1)}>{fmtPct(ev.n1, 2)}</b></span>
              <span>One week <b className={"tk-mono " + dirClass(ev.n5)}>{fmtPct(ev.n5, 2)}</b></span>
            </div>
            <div className="tk-muted tk-after-t">{followUp(ev)}</div>
          </div>
        ) : null}
        <p className="tk-src">
          Prices: Yahoo Finance daily closes{ev.src && ev.src.length ? ". Event checked against " + ev.src.join(", ") : ""}.
        </p>
      </section>
      <section className={"tk-card tk-score " + tier}>
        <div className="tk-score-main">
          <span className="tk-score-sq">{emojiFor(tier, cb)}</span>
          <span className="tk-score-n tk-mono">+{fmtInt(pts)}</span>
          <span className="tk-muted tk-mono">pts</span>
        </div>
        <div className="tk-score-brk tk-mono">
          accuracy {fmtInt(res.base)} &nbsp;+&nbsp; direction {res.dir ? "500 ✓" : "0 ✗"}{res.hint ? "  −  hint " + fmtInt(res.penalty != null ? res.penalty : HINT_COST) : ""}
        </div>
        <div className="tk-score-sc tk-muted">Accuracy is scored against this stock&rsquo;s typical &plusmn;{vol.toFixed(1)}% daily swing.</div>
      </section>
      <button className="tk-btn primary" onClick={onNext} autoFocus>{isLast ? "See results" : "Next round →"}</button>
    </>
  );
}

/* --------------------------------- game ------------------------------ */
function Game({ mode, label, session, hard, onHard, onLock, onNext, onExit, onHint, band, onBand }) {
  const series = mode !== "practice";
  const n = session.results.length;
  const idx = session.revealed ? n - 1 : n;
  const ev = EVENT_BY_ID[session.ids[idx]];
  const res = session.revealed ? session.results[idx] : null;
  const total = session.results.reduce((s, r) => s + r.points, 0);
  const isLast = series && idx === ROUNDS - 1;
  const banded = session.results.filter((r) => r.band > 0 && EVENT_BY_ID[r.id]);
  const bandStats = { n: banded.length, hit: banded.filter((r) => inBand(r.guess, EVENT_BY_ID[r.id].actual, r.band)).length };
  const headRef = useRef(null);
  const firstRun = useRef(true);
  useEffect(() => { try { window.scrollTo(0, 0); } catch (e) { /* ignore */ } }, [idx, session.revealed]);
  useEffect(() => { // keep keyboard focus inside the game when a new round starts
    if (firstRun.current) { firstRun.current = false; return; }
    if (!session.revealed && headRef.current) { try { headRef.current.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }, [idx, session.revealed]);
  if (!ev) return null;
  const srText = res ? "Result. You guessed " + fmtPct(res.guess, 1) + ". The actual move was " + fmtPct(ev.actual, 2) + ". You scored " + fmtInt(res.points) + " points." : "";
  return (
    <main className="tk-main">
      <div className="tk-bar">
        <button className="tk-back" onClick={onExit} aria-label={mode === "practice" ? "End practice" : "Back to home"}><IcoBack /><span>{mode === "practice" ? "End" : "Home"}</span></button>
        <div className="tk-bar-mid tk-mono">
          {series ? (
            <span className="tk-pips">
              {Array.from({ length: ROUNDS }).map((_, i) => {
                const r = session.results[i];
                return <i key={i} className={"tk-pip" + (r ? " " + tierOf(r.points) : "") + (i === idx ? " now" : "")} />;
              })}
            </span>
          ) : null}
          <span>{mode === "daily" ? "Round " + (idx + 1) + "/" + ROUNDS : mode === "archive" ? "Archive · " + (idx + 1) + "/" + ROUNDS : label + " · round " + (idx + 1)}</span>
        </div>
        <div className="tk-bar-r tk-mono">{fmtInt(total)}</div>
      </div>
      <div className="tk-sr" role="status" aria-live="polite">{srText}</div>
      <EventCard ev={ev} hard={hard} revealed={!!res} headRef={headRef} />
      {res ? (
        <Reveal key={"r" + idx} ev={ev} res={res} isLast={isLast} bandStats={bandStats} onNext={onNext} />
      ) : (
        <>
          <GuessPanel key={"g" + idx} ev={ev} mode={mode} onLock={onLock} hint={session.hint === idx} onHint={onHint} band={mode === "practice" ? band : 0} onBand={onBand} />
          {mode === "practice" ? <Switch checked={hard} onChange={onHard} label="Hard mode" hint="Hide company name and ticker" /> : <p className="tk-fine tk-center">Hard mode is {hard ? "on" : "off"} for this game. Change it between games.</p>}
        </>
      )}
    </main>
  );
}

/* ----------------------------- daily summary ------------------------- */
function Summary({ entry, kind, onShare, copied, fallback, onPractice, onStats, onHome }) {
  const cb = useContext(CbCtx);
  const text = shareText(entry, cb, kind);
  const rows = rowsOf(entry.results);
  const rv = review(rows);
  const hintsUsed = entry.results.filter((r) => r.hint).length;
  return (
    <main className="tk-main">
      <section className="tk-card tk-sum">
        <div className="tk-kicker">&gt; tickle #{entry.num} &middot; {kind === "archive" ? "archive" : "complete"}</div>
        <div className="tk-sum-score tk-mono">{fmtInt(entry.score)}<small> / {fmtInt(MAX_DAILY)}</small></div>
        <div className="tk-squares big">{entry.results.map((r, i) => <span key={i}><Sq points={r.points} /></span>)}</div>
        <div className="tk-rows">
          {rows.map(({ res, ev }, i) => (
            <div className="tk-row" key={i}>
              <span className="tk-row-t tk-mono">{ev.ticker}</span>
              <span className="tk-row-g tk-mono">{fmtPct(res.guess, 1)} <em>&rarr;</em> <b className={dirClass(ev.actual)}>{fmtPct(ev.actual, 2)}</b></span>
              <span className="tk-row-p tk-mono"><Sq points={res.points} /> {fmtInt(res.points)}</span>
            </div>
          ))}
        </div>
        {rv ? (
          <div className="tk-review">
            <div className="tk-fact-l">Your read</div>
            <ul className="tk-notes">
              <li>You called the direction on {rv.dirHits} of {rv.n} rounds.</li>
              {rv.n > 1 ? <li>Best call: {rv.best.ev.ticker} (off by {Math.abs(rv.best.res.guess - rv.best.ev.actual).toFixed(1)}). Toughest: {rv.worst.ev.ticker} (off by {Math.abs(rv.worst.res.guess - rv.worst.ev.actual).toFixed(1)}).</li> : null}
              {reviewNotes(rv, true).map((t, i) => <li key={i}>{t}</li>)}
              {hintsUsed ? <li>You used {hintsUsed} hint{hintsUsed === 1 ? "" : "s"} ({"−"}{fmtInt(hintsUsed * HINT_COST)} pts at most).</li> : null}
            </ul>
          </div>
        ) : null}
        <button className="tk-btn primary" onClick={() => onShare(text)}>{copied ? "Copied to clipboard ✓" : "Share result"}</button>
        {fallback ? (<><div className="tk-muted tk-hint">Couldn&rsquo;t reach the clipboard. Select and copy this:</div><textarea className="tk-share" readOnly value={text} onFocus={(e) => e.target.select()} aria-label="Share text" /></>) : <div className="tk-share-prev tk-mono">{text}</div>}
        {kind === "archive" ? <div className="tk-next">Archive games don&rsquo;t count toward streaks.</div> : <div className="tk-next">Next Tickle in <Countdown /></div>}
      </section>
      <div className="tk-two">
        <button className="tk-btn" onClick={kind === "archive" ? onHome : onStats}>{kind === "archive" ? "Back home" : "Statistics"}</button>
        <button className="tk-btn" onClick={onPractice}>Practice</button>
      </div>
    </main>
  );
}

/* --------------------------------- app ------------------------------- */
const sumPts = (results) => results.reduce((a, r) => a + r.points, 0);

export default function App() {
  const [ready, setReady] = useState(false);
  const [prefs, setPrefs] = useState({ theme: "system", hard: false, seenHelp: false, cb: false, band: 0 });
  const [history, setHistory] = useState({});
  const [archive, setArchive] = useState({});
  const [today, setToday] = useState(nyKey());
  const [daily, setDaily] = useState(null);
  const [arch, setArch] = useState(null);
  const [archDate, setArchDate] = useState(null);
  const [practice, setPractice] = useState(null);
  const [view, setView] = useState("home"); // home | game | summary
  const [mode, setMode] = useState(null); // daily | archive | practice
  const [modal, setModal] = useState(null);
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState(false);
  const sysDark = useSystemDark();
  const dark = prefs.theme === "system" ? sysDark : prefs.theme === "dark";
  const stats = useMemo(() => computeStats(history, today), [history, today]);
  const historyRef = useRef(history);
  historyRef.current = history;
  const archiveRef = useRef(archive);
  archiveRef.current = archive;
  const entry = useMemo(() => {
    if (daily && daily.done) return { num: daily.num, score: sumPts(daily.results), results: daily.results };
    const h = history[today];
    return h && Array.isArray(h.results) ? { num: h.num, score: h.score, results: h.results } : null;
  }, [daily, history, today]);
  const archEntry = useMemo(() => {
    if (!archDate) return null;
    if (arch && arch.date === archDate && arch.done) return { num: arch.num, score: sumPts(arch.results), results: arch.results };
    const h = history[archDate] || archive[archDate];
    return h && Array.isArray(h.results) ? { num: h.num, score: h.score, results: h.results } : null;
  }, [arch, archDate, history, archive]);
  const allRows = useMemo(() => {
    const out = [];
    [history, archive].forEach((m) => Object.values(m).forEach((h) => { if (h && Array.isArray(h.results)) out.push(...rowsOf(h.results)); }));
    return out;
  }, [history, archive]);

  const loadSeries = useCallback(async (key, kfn) => {
    const d = await store.get(kfn(key));
    const sane = d && d.date === key && Array.isArray(d.ids) && d.ids.length === ROUNDS && d.ids.every((id) => EVENT_BY_ID[id]) &&
      Array.isArray(d.results) && d.results.length <= ROUNDS && d.results.every((r) => r && EVENT_BY_ID[r.id] && typeof r.guess === "number" && typeof r.points === "number");
    return sane ? d : null;
  }, []);

  useEffect(() => {
    (async () => {
      const p = await store.get(K_PREFS);
      const h = await store.get(K_HIST);
      const a = await store.get(K_ARCH);
      const d = await loadSeries(today, K_DAILY);
      let hh = h && typeof h === "object" ? h : {};
      if (d && d.done && !hh[d.date]) { // repair: finished game whose history write was lost
        hh = { ...hh, [d.date]: { score: sumPts(d.results), num: d.num, results: d.results } };
        store.set(K_HIST, hh);
      }
      if (p) setPrefs((x) => ({ ...x, ...p }));
      setHistory(hh);
      setArchive(a && typeof a === "object" ? a : {});
      setDaily(d);
      setReady(true);
    })();
    // eslint-disable-next-line
  }, []);

  // roll over at midnight New York time
  useEffect(() => {
    const id = setInterval(async () => {
      const k = nyKey();
      if (k !== today) {
        const d = await loadSeries(k, K_DAILY);
        setToday(k); setDaily(d); setCopied(false); setFallback(false);
        if (mode === "daily") { setView("home"); setMode(null); }
      }
    }, 15000);
    return () => clearInterval(id);
  }, [today, loadSeries, mode]);

  const savePrefs = (next) => { setPrefs(next); store.set(K_PREFS, next); };
  const setHard = (v) => savePrefs({ ...prefs, hard: v });
  const setBand = (b) => savePrefs({ ...prefs, band: b });
  const closeModal = () => { setModal(null); if (!prefs.seenHelp) savePrefs({ ...prefs, seenHelp: true }); };
  useEffect(() => { if (ready && !prefs.seenHelp) setModal("help"); }, [ready]); // eslint-disable-line

  const commitDaily = (next) => { setDaily(next); store.set(K_DAILY(next.date), next); };
  const commitArch = (next) => { setArch(next); store.set(K_ARCHDAY(next.date), next); };
  const commitSeries = (next) => { if (mode === "daily") commitDaily(next); else if (mode === "archive") commitArch(next); else setPractice(next); };

  const recordHistory = async (date, rec) => {
    let stored = null;
    try { stored = await store.get(K_HIST); } catch (e) { /* ignore */ }
    const merged = { ...(stored || {}), ...historyRef.current };
    if (!merged[date]) merged[date] = rec; // never overwrite a day that is already recorded
    setHistory(merged);
    await store.set(K_HIST, merged);
  };
  const recordArchive = async (date, rec) => {
    let stored = null;
    try { stored = await store.get(K_ARCH); } catch (e) { /* ignore */ }
    const merged = { ...(stored || {}), ...archiveRef.current };
    if (!merged[date]) merged[date] = rec;
    setArchive(merged);
    await store.set(K_ARCH, merged);
  };

  const startDaily = () => {
    setMode("daily");
    if (entry) { setView(daily && daily.done && daily.revealed ? "game" : "summary"); return; }
    let d = daily && daily.date === today ? daily : null;
    if (!d) {
      d = { date: today, num: tickleNo(today), ids: dealDay(today), results: [], revealed: false, done: false, hint: null };
      commitDaily(d);
    }
    setView("game");
  };

  const startArchive = async (date) => {
    setArchDate(date); setCopied(false); setFallback(false);
    const saved = await loadSeries(date, K_ARCHDAY);
    const rec = history[date] || archive[date];
    if (saved && saved.done && saved.revealed) { // the final reveal has not been dismissed yet
      if (!rec) recordArchive(date, { score: sumPts(saved.results), num: saved.num, results: saved.results });
      setArch(saved); setMode("archive"); setView("game");
      return;
    }
    if (rec && Array.isArray(rec.results)) { setArch(null); setMode("archive"); setView("summary"); return; }
    let d = saved;
    if (!d) { // a daily left unfinished when midnight passed carries over into the archive
      const old = await loadSeries(date, K_DAILY);
      if (old && !old.done) { d = { ...old }; commitArch(d); }
    }
    if (d && d.done) { // finished game whose archive write was lost
      recordArchive(date, { score: sumPts(d.results), num: d.num, results: d.results });
    }
    if (!d) d = { date, num: tickleNo(date), ids: dealDay(date), results: [], revealed: false, done: false, hint: null };
    setArch(d); setMode("archive");
    setView(d.done && !d.revealed ? "summary" : "game");
  };

  const drawPractice = (filter, bag, last) => {
    let b = bag.slice();
    if (!b.length) {
      const pool = EVENTS.filter((e) => !filter || e.ticker === filter).map((e) => e.id);
      b = shuffle(pool, Math.random);
      if (b.length > 1 && b[0] === last) { const t = b[0]; b[0] = b[1]; b[1] = t; }
    }
    return [b[0], b.slice(1)];
  };

  const startPractice = (filter) => {
    const [id, bag] = drawPractice(filter, [], null);
    setPractice({ filter, ids: [id], bag, results: [], revealed: false, hint: null });
    setMode("practice");
    setView("game");
  };

  const activeSession = () => (mode === "daily" ? daily : mode === "archive" ? arch : practice);

  const takeHint = () => {
    const sess = activeSession();
    if (!sess || sess.revealed || sess.hint === sess.results.length) return;
    commitSeries({ ...sess, hint: sess.results.length });
  };

  const lock = (guess) => {
    const sess = activeSession();
    if (!sess || sess.revealed) return;
    const idx = sess.results.length;
    const ev = EVENT_BY_ID[sess.ids[idx]];
    const hint = sess.hint === idx;
    const sc = scoreGuess(guess, ev.actual, ev.vol, hint);
    const res = { id: ev.id, guess, points: sc.total, base: sc.base, dir: sc.dir, hard: prefs.hard, scale: Math.round(sc.scale * 100) / 100, hint, penalty: sc.penalty };
    if (mode === "practice" && prefs.band > 0) res.band = prefs.band;
    const next = { ...sess, results: [...sess.results, res], revealed: true };
    if (mode !== "practice" && next.results.length >= ROUNDS) {
      next.done = true;
      const rec = { score: sumPts(next.results), num: next.num, results: next.results };
      if (mode === "daily") recordHistory(next.date, rec); else recordArchive(next.date, rec);
    }
    commitSeries(next);
  };

  const advance = () => {
    const sess = activeSession();
    if (mode === "practice") {
      const last = practice.ids[practice.ids.length - 1];
      const [id, bag] = drawPractice(practice.filter, practice.bag, last);
      setPractice({ ...practice, ids: [...practice.ids, id], bag, revealed: false });
      return;
    }
    commitSeries({ ...sess, revealed: false });
    if (sess.done) setView("summary");
  };

  const goHome = () => { setView("home"); setMode(null); };

  const share = async (text) => {
    const ok = await copyText(text);
    if (ok) { setCopied(true); setFallback(false); setTimeout(() => setCopied(false), 2200); } else setFallback(true);
  };

  const session = activeSession();
  const hl = entry ? Math.min(4, Math.floor(entry.score / 5000)) : -1;
  const isArchiveKind = mode === "archive" && !history[archDate];
  const sumEntry = mode === "archive" ? archEntry : entry;

  return (
    <CbCtx.Provider value={!!prefs.cb}>
      <div className="tk" data-theme={dark ? "dark" : "light"} data-cb={prefs.cb ? "on" : "off"}>
        <style>{CSS}</style>
        <div className="tk-wrap">
          <Header onHome={goHome} onHelp={() => setModal("help")} onStats={() => setModal("stats")} onSettings={() => setModal("settings")} />
          {!ready ? (
            <main className="tk-main"><p className="tk-muted tk-center tk-mono">loading&hellip;</p></main>
          ) : view === "home" ? (
            <Home today={today} daily={daily} entry={entry} hard={prefs.hard} onHard={setHard} onDaily={startDaily} onPractice={startPractice} onResults={startDaily} history={history} archive={archive} onArchive={startArchive} />
          ) : view === "summary" && sumEntry ? (
            <Summary entry={sumEntry} kind={isArchiveKind ? "archive" : "daily"} onShare={share} copied={copied} fallback={fallback} onHome={goHome} onStats={() => setModal("stats")} onPractice={() => { goHome(); setTimeout(() => { const el = document.getElementById("tk-practice"); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60); }} />
          ) : session ? (
            <Game mode={mode} label={mode === "practice" ? (session.filter || "ALL") : ""} session={session} hard={prefs.hard} onHard={setHard} onLock={lock} onNext={advance} onExit={goHome} onHint={takeHint} band={prefs.band || 0} onBand={setBand} />
          ) : null}
          <footer className="tk-foot">For learning only, not financial advice.</footer>
        </div>
        {modal === "help" ? <HelpModal onClose={closeModal} /> : null}
        {modal === "stats" ? <StatsModal stats={stats} highlight={hl} rows={allRows} archiveCount={Object.keys(archive).length} onClose={closeModal} /> : null}
        {modal === "settings" ? <SettingsModal prefs={prefs} onPrefs={savePrefs} lockHard={view === "game" && mode !== "practice"} onClose={closeModal} /> : null}
      </div>
    </CbCtx.Provider>
  );
}

/* --------------------------------- css ------------------------------- */
const CSS = `
.tk{--bg:#f5f5f0;--surface:#ffffff;--surface2:#eeeee7;--text:#14181a;--muted:#667370;--border:#d9dad2;--up:#087a43;--down:#c4202f;--warn:#9a6700;--ring:#14181a;--upbg:rgba(8,122,67,.09);--downbg:rgba(196,32,47,.09);
--mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;--sans:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
min-height:100vh;background:var(--bg);color:var(--text);font-family:var(--sans);-webkit-font-smoothing:antialiased;line-height:1.45}
.tk[data-theme=dark]{--bg:#090d0c;--surface:#111715;--surface2:#19211e;--text:#e8f0ec;--muted:#8d9c96;--border:#25312c;--up:#3ddc84;--down:#ff6376;--warn:#f2c230;--ring:#e8f0ec;--upbg:rgba(61,220,132,.10);--downbg:rgba(255,99,118,.10)}
.tk *{box-sizing:border-box}
.tk :where(button){font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.tk :where(button,input):focus-visible{outline:2px solid var(--ring);outline-offset:2px}
.tk-wrap{max-width:520px;margin:0 auto;padding:0 14px 18px}
.tk-mono{font-family:var(--mono);font-variant-numeric:tabular-nums}
.tk-muted{color:var(--muted)}.tk-center{text-align:center}
.up{color:var(--up)}.down{color:var(--down)}.flat{color:var(--muted)}
.tk-head{display:flex;align-items:center;justify-content:space-between;padding:12px 0 10px;border-bottom:1px solid var(--border);margin-bottom:14px}
.tk-logo{background:none;border:0;padding:4px 0;font-family:var(--mono);font-weight:800;font-size:26px;letter-spacing:-.04em}
.tk-cursor{color:var(--up);animation:tkblink 1.1s steps(1) infinite}
@keyframes tkblink{50%{opacity:0}}
.tk-head-r{display:flex;gap:2px}
.tk-icon{background:none;border:0;width:40px;height:40px;border-radius:10px;display:grid;place-items:center;color:var(--muted)}
.tk-icon:hover{background:var(--surface2);color:var(--text)}
.tk-main{display:flex;flex-direction:column;gap:12px}
.tk-tag{margin:2px 0 2px;color:var(--muted);font-size:15px}
.tk-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px}
.tk-kicker{font-family:var(--mono);font-size:12px;color:var(--up);text-transform:uppercase;letter-spacing:.08em;margin-bottom:8px}
.tk-p{margin:8px 0;font-size:14px}.tk-tight{margin-top:0;color:var(--muted)}
.tk-daily-row{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px}
.tk-daily-num{font-family:var(--mono);font-weight:800;font-size:24px;letter-spacing:-.02em}
.tk-daily-meta{font-size:12px;color:var(--muted);text-align:right;line-height:1.5}
.tk-btn{width:100%;min-height:50px;border-radius:12px;border:1px solid var(--border);background:var(--surface);font-weight:700;font-size:16px;padding:12px 16px}
.tk-btn:hover{background:var(--surface2)}
.tk-btn.primary{background:var(--text);color:var(--bg);border-color:var(--text)}
.tk-btn.primary:hover{opacity:.9;background:var(--text)}
.tk-btn.ghost{background:none;border:1px dashed var(--border);color:var(--muted)}
.tk-btn.small{min-height:42px;font-size:13px;font-weight:600;padding:8px 12px}.tk-guess .tk-btn.small{margin-bottom:10px}.tk-card>.tk-btn.small{margin-top:10px}
.tk-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tk-next{margin-top:12px;text-align:center;font-size:13px;color:var(--muted)}
.tk-done{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;gap:10px;flex-wrap:wrap}
.tk-done-score{font-size:30px;font-weight:800}.tk-done-score small,.tk-sum-score small{font-size:14px;color:var(--muted);font-weight:600}
.tk-squares{font-size:22px;letter-spacing:2px}.tk-squares.big{font-size:30px;margin:6px 0 14px}
.tk-switch{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px 14px;text-align:left}
.tk-switch-txt{display:flex;flex-direction:column}.tk-switch-txt b{font-size:15px}.tk-switch-txt small{color:var(--muted);font-size:12.5px}
.tk-sw{flex:none;width:46px;height:28px;border-radius:14px;background:var(--surface2);border:1px solid var(--border);position:relative;transition:background .2s}
.tk-sw-dot{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:var(--muted);transition:transform .2s,background .2s}
.tk-sw.on{background:var(--upbg);border-color:var(--up)}.tk-sw.on .tk-sw-dot{transform:translateX(18px);background:var(--up)}
.tk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.tk-tile{display:flex;flex-direction:column;align-items:flex-start;gap:1px;background:var(--bg);border:1px solid var(--border);border-radius:11px;padding:10px 10px 9px;text-align:left;min-height:74px}
.tk-tile:hover{border-color:var(--up)}
.tk-tile-t{font-weight:800;font-size:17px;letter-spacing:-.01em}.tk-tile-c{font-size:12.5px;color:var(--text);line-height:1.2}.tk-tile-n{font-size:10.5px;color:var(--muted);margin-top:auto}
.tk-tile.all{border-style:dashed}
.tk-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:36px}
.tk-back{min-height:40px;display:flex;align-items:center;gap:2px;background:none;border:0;color:var(--muted);padding:6px 6px 6px 0;font-size:14px;font-weight:600}
.tk-bar-mid{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--muted)}
.tk-bar-r{font-size:14px;font-weight:700;min-width:60px;text-align:right}
.tk-pips{display:flex;gap:5px}.tk-pip{width:12px;height:12px;border-radius:3px;background:var(--surface2);border:1px solid var(--border);display:block}
.tk-pip.g{background:var(--up);border-color:var(--up)}.tk-pip.y{background:var(--warn);border-color:var(--warn)}.tk-pip.r{background:var(--down);border-color:var(--down)}
.tk-pip.now{border-color:var(--text);box-shadow:0 0 0 1px var(--text)}
.tk-event{padding:16px 16px 14px}
.tk-ev-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px;flex-wrap:wrap}
.tk-ev-id{display:flex;flex-direction:column;min-width:0}
.tk-ev-ticker{font-weight:800;font-size:22px;letter-spacing:.01em;line-height:1.1}.tk-ev-ticker.masked{color:var(--muted);letter-spacing:.2em}
.tk-ev-co{font-size:13px;color:var(--muted)}
.tk-chips{display:flex;gap:6px;flex-wrap:wrap}
.tk-chip{font-family:var(--mono);font-size:11px;padding:3px 8px;border-radius:999px;border:1px solid var(--border);background:var(--bg);white-space:nowrap}
.tk-chip.alt{color:var(--up);border-color:var(--up);background:var(--upbg)}
.tk-headline{font-size:20px;line-height:1.25;font-weight:750;margin:0 0 8px;letter-spacing:-.01em}
.tk-summary{font-size:15px;line-height:1.5;margin:0 0 14px;color:var(--text)}
.tk-facts{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding-top:12px;border-top:1px dashed var(--border)}.tk-facts .span2{grid-column:1/-1}
.tk-fact-l{font-family:var(--mono);font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-bottom:3px}.tk-fact-l.center{text-align:center}
.tk-fact-v{font-size:16px;font-weight:700}.tk-fact-v.sm{font-size:14px}.tk-redact{color:var(--muted);letter-spacing:-.02em;font-size:14px}
.tk-guess{padding:14px 14px 16px}
.tk-big{text-align:center;font-size:58px;font-weight:800;letter-spacing:-.03em;line-height:1.1;margin:4px 0 12px;color:var(--c)}
.tk-presets{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:14px}
.tk-preset{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:8px 2px;min-height:52px;border-radius:10px;border:1px solid var(--border);background:var(--bg);line-height:1.15}
.tk-preset-v{font-weight:800;font-size:15px}.tk-preset-l{font-size:10px;color:var(--muted);text-align:center}
.tk-preset.up .tk-preset-v{color:var(--up)}.tk-preset.down .tk-preset-v{color:var(--down)}
.tk-preset.on .tk-preset-l{color:var(--text)}.tk-preset.on{border-color:var(--c);background:var(--surface2);box-shadow:0 0 0 1px var(--c) inset}
.tk-sliderrow{display:flex;align-items:center;gap:6px}
.tk-step{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid var(--border);background:var(--bg);font-family:var(--mono);font-size:20px;font-weight:700;line-height:1;display:grid;place-items:center}
.tk-step:disabled{opacity:.35;cursor:default}
.tk-slider{position:relative;flex:1;height:44px}
.tk-track{position:absolute;left:14px;right:14px;top:50%;height:8px;margin-top:-4px;border-radius:4px;background:var(--surface2);border:1px solid var(--border)}
.tk-fill{position:absolute;top:-1px;bottom:-1px;background:var(--c);border-radius:4px}
.tk-zero{position:absolute;top:-6px;bottom:-6px;width:2px;margin-left:-1px;background:var(--muted);opacity:.7}
.tk-range{position:absolute;inset:0;width:100%;height:44px;margin:0;background:transparent;-webkit-appearance:none;appearance:none;cursor:pointer}
.tk-range::-webkit-slider-runnable-track{height:44px;background:transparent}
.tk-range::-moz-range-track{height:44px;background:transparent}
.tk-range::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:8px;border-radius:50%;background:var(--surface);border:3px solid var(--c);box-shadow:0 1px 4px rgba(0,0,0,.3)}
.tk-range::-moz-range-thumb{box-sizing:border-box;width:28px;height:28px;border-radius:50%;background:var(--surface);border:3px solid var(--c);box-shadow:0 1px 4px rgba(0,0,0,.3)}
.tk-range:focus-visible{outline:none}
.tk-range:focus-visible::-webkit-slider-thumb{outline:2px solid var(--ring);outline-offset:2px}.tk-range:focus-visible::-moz-range-thumb{outline:2px solid var(--ring);outline-offset:2px}
.tk-ticks{position:relative;height:16px;margin:0 60px 14px 60px;font-size:10.5px;color:var(--muted)}
.tk-ticks span{position:absolute;transform:translateX(-50%);top:0}
.tk-btn.lock{font-family:var(--mono)}
.tk-nl{padding:2px 4px 4px}
.tk-nl-top,.tk-nl-bottom{position:relative;height:34px;margin:0 8px}
.tk-nl-pill{position:absolute;font-family:var(--mono);font-size:12px;font-weight:700;padding:4px 8px;border-radius:7px;white-space:nowrap;transition:left .7s cubic-bezier(.2,.8,.2,1),transform .7s cubic-bezier(.2,.8,.2,1)}
.tk-nl-pill.guess{top:0;background:var(--text);color:var(--bg)}
.tk-nl-pill.actual{bottom:0;border:1.5px solid currentColor;background:var(--surface)}
.tk-nl-pill.actual.up{color:var(--up)}.tk-nl-pill.actual.down{color:var(--down)}.tk-nl-pill.actual.flat{color:var(--muted)}
.tk-nl-caret{position:absolute;width:0;height:0;margin-left:-5px;border-left:5px solid transparent;border-right:5px solid transparent;transition:left .7s cubic-bezier(.2,.8,.2,1)}
.tk-nl-caret.pt-g{bottom:2px;border-top:6px solid var(--text)}
.tk-nl-caret.pt-a{top:2px;border-bottom:6px solid currentColor}.tk-nl-caret.pt-a.up{color:var(--up)}.tk-nl-caret.pt-a.down{color:var(--down)}.tk-nl-caret.pt-a.flat{color:var(--muted)}
.tk-nl-line{position:relative;height:26px;margin:0 8px}
.tk-nl-axis{position:absolute;left:0;right:0;top:12px;height:2px;background:var(--border)}
.tk-nl-tick{position:absolute;top:8px;width:1px;height:10px;background:var(--border);display:block}.tk-nl-tick.zero{top:5px;height:16px;width:2px;margin-left:-1px;background:var(--muted)}
.tk-nl-bar{position:absolute;top:10px;height:6px;border-radius:3px;opacity:.45;transition:left .7s cubic-bezier(.2,.8,.2,1),width .7s cubic-bezier(.2,.8,.2,1)}
.tk-nl-bar.g{background:var(--up)}.tk-nl-bar.y{background:var(--warn)}.tk-nl-bar.r{background:var(--down)}
.tk-nl-sp{z-index:2;position:absolute;top:7px;width:10px;height:10px;margin-left:-5px;margin-top:1px;transform:rotate(45deg);border:2px solid var(--muted);background:var(--surface)}
.tk-nl-dot{position:absolute;top:6px;width:14px;height:14px;margin-left:-7px;border-radius:50%;transition:left .7s cubic-bezier(.2,.8,.2,1)}
.tk-nl-dot.guess{background:var(--surface);border:3px solid var(--text)}
.tk-nl-dot.actual{background:var(--muted);border:2px solid var(--surface)}.tk-nl-dot.actual.up{background:var(--up)}.tk-nl-dot.actual.down{background:var(--down)}
.tk-nl-labels{position:relative;height:16px;margin:0 8px;font-size:10px;color:var(--muted)}
.tk-nl-labels span{position:absolute;transform:translateX(-50%)}
.tk-nl-legend{display:flex;justify-content:center;gap:14px;font-size:11px;color:var(--muted);margin-top:8px;flex-wrap:wrap}
.tk-nl-legend .lg{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px;vertical-align:-1px}
.tk-nl-legend .lg.guess{border:2px solid var(--text)}.tk-nl-legend .lg.actual{background:linear-gradient(90deg,var(--down) 50%,var(--up) 50%)}.tk-nl-legend .lg.sp{border-radius:1px;transform:rotate(45deg);border:2px solid var(--muted)}
.tk-trio{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;margin:14px 0 4px;padding-top:12px;border-top:1px dashed var(--border)}
.tk-trio-v{font-size:22px;font-weight:800}
.tk-sp{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:13px;padding:10px 0;border-bottom:1px dashed var(--border)}
.tk-why{margin:12px 0 0;font-size:14.5px;line-height:1.5}.tk-why .tk-fact-l{display:block}
.tk-score{padding:14px 16px}
.tk-score-main{display:flex;align-items:baseline;gap:10px}.tk-score-sq{font-size:22px}
.tk-score-n{font-size:38px;font-weight:800;letter-spacing:-.02em}
.tk-score.g .tk-score-n{color:var(--up)}.tk-score.r .tk-score-n{color:var(--down)}.tk-score.y .tk-score-n{color:var(--warn)}
.tk-score-brk{font-size:12px;color:var(--muted);margin-top:2px}
.tk-sum{text-align:center}.tk-sum .tk-kicker{text-align:left}
.tk-sum-score{font-size:42px;font-weight:800;letter-spacing:-.03em}
.tk-rows{text-align:left;margin:4px 0 16px;border-top:1px dashed var(--border)}
.tk-row{display:grid;grid-template-columns:54px 1fr auto;gap:8px;padding:9px 0;border-bottom:1px dashed var(--border);font-size:13px;align-items:center}
.tk-row-t{font-weight:800}.tk-row-g em{color:var(--muted);font-style:normal}.tk-row-p{text-align:right;font-weight:700}
.tk-share{width:100%;margin-top:10px;font-family:var(--mono);font-size:13px;padding:10px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);resize:none;height:56px}
.tk-hint{font-size:12px;margin-top:10px}.tk-share-prev{margin-top:10px;font-size:12.5px;color:var(--muted);word-break:break-word}
.tk-foot{text-align:center;color:var(--muted);font-size:12px;margin-top:22px;padding-top:12px;border-top:1px solid var(--border);font-family:var(--mono)}
.tk-overlay{position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:flex-start;justify-content:center;padding:6vh 14px 14px;z-index:50;overflow:auto}
.tk-modal{width:100%;max-width:440px;background:var(--surface);color:var(--text);border:1px solid var(--border);border-radius:16px;padding:16px 18px 18px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.tk-modal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}.tk-modal-head h2{margin:0;font-size:18px}
.tk-help{padding-left:20px;margin:8px 0;font-size:14.5px}.tk-help li{margin:8px 0}
.tk-legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-family:var(--mono);font-size:12.5px;margin:10px 0}
.tk-fine{font-size:12px;color:var(--muted);margin:10px 0 0}
.tk-statgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center;margin:6px 0 10px}
.tk-stat-n{font-family:var(--mono);font-size:22px;font-weight:800}.tk-stat-l{font-size:11px;color:var(--muted)}
.tk-sub{font-size:14px;margin:12px 0 8px}
.tk-dist-row{display:flex;align-items:center;gap:8px;margin:5px 0}.tk-dist-l{width:44px;font-family:var(--mono);font-size:12px;color:var(--muted);text-align:right}
.tk-dist-bar{flex:1}.tk-dist-fill{background:var(--muted);color:var(--bg);font-family:var(--mono);font-size:12px;font-weight:700;text-align:right;padding:2px 6px;min-width:0;border-radius:4px;min-height:20px}.tk-dist-fill.hl{background:var(--up)}.tk-dist-fill.zero{background:var(--surface2);color:var(--muted)}
.tk[data-cb=on]{--up:#0a62c4;--down:#bd5400;--warn:#6b7480;--upbg:rgba(10,98,196,.09);--downbg:rgba(189,84,0,.09)}
.tk[data-cb=on][data-theme=dark]{--up:#5aa9ff;--down:#ffa24d;--warn:#aab4c0;--upbg:rgba(90,169,255,.13);--downbg:rgba(255,162,77,.13)}
.tk-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.tk-exp{display:flex;flex-direction:column;gap:3px;margin:0 0 14px;padding:9px 11px;border:1px solid var(--border);border-radius:10px;background:var(--bg);font-size:13px}.tk-exp .tk-fact-l{margin:0}
.tk-seg{display:inline-flex;border:1px solid var(--border);border-radius:10px;overflow:hidden;flex:none}
.tk-seg-b{flex:1;background:var(--bg);border:0;border-right:1px solid var(--border);padding:8px 12px;min-height:40px;font-size:13px;font-weight:700}.tk-seg-b:last-child{border-right:0}
.tk-seg-b.on{background:var(--text);color:var(--bg)}
.tk-seg-b:focus-visible{outline-offset:-3px;position:relative;z-index:1}.tk-seg-b.on:focus-visible{outline-color:var(--bg)}
.tk-bandrow,.tk-set-row{display:flex;flex-direction:column;gap:8px;margin:0 0 12px;padding:10px 12px;border:1px dashed var(--border);border-radius:12px}
.tk-set-row{border-style:solid}.tk-bandrow .tk-seg,.tk-set-row .tk-seg{width:100%}
.tk-set .tk-switch{margin-bottom:10px}
.tk-bandfill{position:absolute;top:-5px;bottom:-5px;border-radius:5px;background:rgba(128,128,128,.2);border:1px dashed var(--muted)}
.tk-nl-band{position:absolute;top:4px;height:18px;border-radius:4px;border:1.5px dashed var(--muted);background:rgba(128,128,128,.14)}
.tk-nl-legend .lg.band{border-radius:2px;border:1.5px dashed var(--muted);width:12px;height:8px}
.tk-bandres{padding:8px 0;font-size:13px;border-bottom:1px dashed var(--border)}.tk-bandres.in b{color:var(--up)}.tk-bandres.out b{color:var(--down)}
.tk-after{margin-top:12px;padding-top:10px;border-top:1px dashed var(--border)}.tk-after-row{display:flex;gap:18px;flex-wrap:wrap;font-size:14px}.tk-after-t{font-size:13px;margin-top:3px}
.tk-src{margin:12px 0 0;font-size:11.5px;color:var(--muted)}
.tk-score-sc{font-size:11.5px;margin-top:4px}
.tk-hintbox:focus{outline:none}.tk-hintbox.on{margin:0 0 12px;padding:10px 12px;border:1px dashed var(--muted);border-radius:10px;font-size:14px}.tk-hintbox .tk-fact-l{display:block}.tk-headline:focus{outline:none}
.tk-arch{display:flex;flex-direction:column;border-top:1px dashed var(--border);margin-bottom:4px}
.tk-arch-row{display:grid;grid-template-columns:30px 1fr auto;gap:8px;align-items:center;min-height:46px;background:none;border:0;border-bottom:1px dashed var(--border);padding:6px 2px;text-align:left;font-size:13px}
.tk-arch-row:hover{background:var(--surface2)}.tk-arch-n{color:var(--muted);font-size:12px}
.tk-arch-s{font-size:11px;display:flex;align-items:center;justify-content:flex-end;white-space:nowrap}.tk-arch-s b{margin-left:6px;font-size:12px}.tk-arch-s em{font-style:normal;font-weight:800;color:var(--up);font-size:13px}
.tk-reads{border:1px solid var(--border);border-radius:10px;overflow:hidden;font-size:13px;margin-top:6px}
.tk-read-row{display:grid;grid-template-columns:1.3fr .8fr .9fr 1fr;gap:6px;padding:7px 10px;border-bottom:1px solid var(--border)}.tk-read-row:last-child{border-bottom:0}
.tk-read-row.head{font-family:var(--mono);font-size:10.5px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);background:var(--bg)}
.tk-notes{margin:8px 0 0;padding-left:18px;font-size:13.5px;text-align:left}.tk-notes li{margin:5px 0}
.tk-review{text-align:left;margin:0 0 14px;padding-top:12px;border-top:1px dashed var(--border)}
@media (max-width:360px){.tk-ticks span.minor{display:none}.tk-back span{display:none}.tk-bar-mid{gap:6px}.tk-bar-r{min-width:48px}}
@media (max-width:380px){.tk-big{font-size:50px}.tk-preset-l{font-size:9.5px}.tk-headline{font-size:18.5px}.tk-grid{grid-template-columns:repeat(2,1fr)}.tk-ticks{margin:0 60px 14px}}
@media (prefers-reduced-motion:reduce){.tk *{animation:none!important;transition:none!important}}
`;
