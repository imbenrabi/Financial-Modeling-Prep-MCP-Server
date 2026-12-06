import { FMPClient } from "../FMPClient.js";
import type { ExchangeMarketHours, HolidayByExchange } from "./types.js";

export class MarketHoursClient extends FMPClient {

  /**
   * Get market hours for a specific exchange
   * @param exchange Exchange name/code
   * @param timestamp Optional Unix timestamp in seconds to evaluate the hours at (milliseconds are not understood by FMP)
   */
  async getExchangeMarketHours(
    exchange: string,
    timestamp?: number
  ): Promise<ExchangeMarketHours[]> {
    return super.get<ExchangeMarketHours[]>(
      "/exchange-market-hours",
      { exchange, timestamp }
    );
  }

  /**
   * Get holidays for a specific exchange
   * @param exchange Exchange name/code
   * @param from Optional Start date for the holidays
   * @param to Optional End date for the holidays
   */
  async getHolidaysByExchange(
    exchange: string,
    from?: string,
    to?: string
  ): Promise<HolidayByExchange[]> {
    return super.get<HolidayByExchange[]>(
      "/holidays-by-exchange",
      { exchange, from, to }
    );
  }

  /**
   * Get market hours for all exchanges
   * @param timestamp Optional Unix timestamp in seconds to evaluate the hours at (milliseconds are not understood by FMP)
   */
  async getAllExchangeMarketHours(
    timestamp?: number
  ): Promise<ExchangeMarketHours[]> {
    return super.get<ExchangeMarketHours[]>(
      "/all-exchange-market-hours",
      { timestamp }
    );
  }
}
