// 获取URL的域名部分，用于生成Favicon地址
export function getFaviconDomain(url: string): string {
    try {
        const urlObj = new URL(url)
        return urlObj.hostname
    } catch {
        return url
    }
}
