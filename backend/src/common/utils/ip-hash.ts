import { createHash } from 'node:crypto'

/**
 * IP 哈希：用于反滥用，不保存原始 IP（docs/API.md §17、AGENTS §28）。
 * 盐值来自环境变量 `CONTACT_IP_SALT`（readEnv 提供；生产缺失或仍是开发占位值时启动即失败，
 * 非生产使用 `dev-only-ip-salt` 默认值）。
 */
export function hashIp(ip: string | undefined, salt: string): string | null {
  if (!ip) {
    return null
  }

  return createHash('sha256').update(`${salt}:${ip}`).digest('hex')
}
