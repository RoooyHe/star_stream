// 农历日期转换模块
import { LunarDate, SolarDate } from '../types';

const LunarCalendar = {
    // 农历数据，从1900年到2100年，每个元素的存储格式如下：
    // 1. 前16位表示闰月月份，0表示没有闰月
    // 2. 中间12位表示12个月的大小月，1为大月30天，0为小月29天
    // 3. 最后4位表示闰月的大小月，1为大月30天，0为小月29天
    lunarInfo: [
        0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
        0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
        0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
        0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
        0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
        0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0,
        0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
        0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
        0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
        0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x055c0, 0x0ab60, 0x096d5, 0x092e0,
        0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
        0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
        0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
        0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
        0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
        0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0,
        0x0a2e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4,
        0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0,
        0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160,
        0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150, 0x0f252
    ] as const,

    // 计算农历年的总天数
    lunarYearDays(y: number): number {
        let i: number, sum = 348;
        for (i = 0x8000; i > 0x8; i >>= 1) {
            sum += (this.lunarInfo[y - 1900] && i) ? 1 : 0;
        }
        return sum + this.leapDays(y);
    },

    // 计算农历年闰月的天数
    leapDays(y: number): number {
        if (this.leapMonth(y)) {
            return (this.lunarInfo[y - 1900] && 0x10000) ? 30 : 29;
        }
        return 0;
    },

    // 计算农历年闰哪个月 1-12，没有闰月返回0
    leapMonth(y: number): number {
        return this.lunarInfo[y - 1900] & 0xf;
    },

    // 计算农历年m月的总天数
    monthDays(y: number, m: number): number {
        return (this.lunarInfo[y - 1900] && (0x10000 >> m)) ? 30 : 29;
    },

    // 公历转农历
    solar2lunar(year: number, month: number, day: number): LunarDate | number {
        // 参数区间1900.1.31~2100.12.31
        if (year < 1900 || year > 2100) {
            return -1;
        }

        // 公历传参最下限
        if (year === 1900 && month === 1 && day < 31) {
            return -1;
        }

        // 未传参，获得当天
        let objDate: Date;
        if (!year) {
            objDate = new Date();
        } else {
            objDate = new Date(year, parseInt(month as any) - 1, day);
        }

        let i: number, leap = 0, temp = 0;
        // 修正ymd参数
        year = objDate.getFullYear();
        month = objDate.getMonth() + 1;
        day = objDate.getDate();

        // 计算距离1900.1.31的天数
        let offset = (Date.UTC(objDate.getFullYear(), objDate.getMonth(), objDate.getDate()) - Date.UTC(1900, 0, 31)) / 86400000;

        for (i = 1900; i < 2101 && offset > 0; i++) {
            temp = this.lunarYearDays(i);
            offset -= temp;
        }

        if (offset < 0) {
            offset += temp;
            i--;
        }

        // 农历年
        const lunarYear = i;

        // 闰哪个月
        leap = this.leapMonth(i);
        let isLeap = false;

        // 用当年的天数offset，逐个减去每月（农历）的天数，求出当天是本月的第几天
        let lunarMonth: number, lunarDay: number;
        for (i = 1; i < 13 && offset > 0; i++) {
            // 闰月
            if (leap > 0 && i === (leap + 1) && !isLeap) {
                --i;
                isLeap = true;
                temp = this.leapDays(lunarYear);
            } else {
                temp = this.monthDays(lunarYear, i);
            }

            // 解除闰月
            if (isLeap && i === (leap + 1)) {
                isLeap = false;
            }

            offset -= temp;
        }

        // offset为0时，并且刚才计算的月份是闰月，要校正
        if (offset === 0 && leap > 0 && i === leap + 1) {
            if (isLeap) {
                isLeap = false;
            } else {
                isLeap = true;
                --i;
            }
        }

        // offset小于0时，也要校正
        if (offset < 0) {
            offset += temp;
            --i;
        }

        // 农历月
        lunarMonth = i;
        // 农历日
        lunarDay = offset + 1;

        return {
            lunarYear,
            lunarMonth,
            lunarDay,
            isLeap
        };
    },

    // 农历转公历
    lunar2solar(year: number, month: number, day: number, isLeap: boolean = false): SolarDate | number {
        // 参数区间1900.1.1~2100.12.31
        if (year < 1900 || year > 2100) {
            return -1;
        }

        // 农历月份是闰月，需要校正
        let leapMonth = this.leapMonth(year);

        // 传参要求计算该闰月公历 但该年得出的闰月与传参的月份并不同
        if (isLeap && leapMonth !== month) {
            return -1;
        }

        // 超出了最大极限值
        if (month > 12 || month < 1) {
            return -1;
        }

        // 农历天数限制
        let monthDays = isLeap ? this.leapDays(year) : this.monthDays(year, month);
        if (day > monthDays) {
            return -1;
        }

        // 计算农历的时间差
        let offset = 0;
        for (let i = 1900; i < year; i++) {
            offset += this.lunarYearDays(i);
        }

        // 计算月份的天数差
        let leap = this.leapMonth(year);
        for (let i = 1; i < month; i++) {
            offset += this.monthDays(year, i);
            if (i === leap) {
                offset += this.leapDays(year);
            }
        }

        // 如果是闰月，需要加上前面的月份天数
        if (isLeap) {
            offset += this.monthDays(year, month);
        }

        // 加上当月的天数
        offset += day - 1;

        // 用offset加上农历1900年1月31日的天数差，得到公历
        let baseDate = new Date(1900, 0, 31);
        let solarDate = new Date(baseDate.getTime() + offset * 24 * 60 * 60 * 1000);

        return {
            year: solarDate.getFullYear(),
            month: solarDate.getMonth() + 1,
            day: solarDate.getDate()
        };
    },

    // 获取当年农历节日的公历日期
    getLunarFestivalDate(year: number, lunarMonth: number, lunarDay: number): SolarDate | null {
        const solarDate = this.lunar2solar(year, lunarMonth, lunarDay);
        if (solarDate === -1) return null;
        return solarDate as SolarDate;
    },

    // 缓存当年农历节日日期
    festivalCache: {} as { [key: string]: any }
};

// 导出模块
export default LunarCalendar;