type TcacheValue = {
  value: string
  expiresAt: number
}

type TredisLike = {
  get: (iKey: string) => Promise<string | null>
  set: (
    iKey: string,
    iValue: string,
    iMode: "EX",
    iTtlSeconds: number,
  ) => Promise<unknown>
}

const LdMemoryCache = new Map<string, TcacheValue>()

const fnLoadIoRedis = async (): Promise<{
  default: new (iUrl: string) => TredisLike
} | null> => {
  try {
    const LfnDynamicImport = new Function("m", "return import(m)") as (
      iModuleName: string,
    ) => Promise<{ default: new (iUrl: string) => TredisLike }>

    return await LfnDynamicImport("ioredis")
  } catch {
    return null
  }
}

const fnCreateRedisClient = async (): Promise<TredisLike | null> => {
  const LdRedisModule = await fnLoadIoRedis()

  if (!LdRedisModule) {
    return null
  }

  const LredisUrl = process.env.REDIS_URL

  if (!LredisUrl) {
    return null
  }

  const LRedis = LdRedisModule.default

  return new LRedis(LredisUrl)
}

let LdClientPromise: Promise<TredisLike | null> | null = null

export const fnGetRedisClient = async (): Promise<TredisLike | null> => {
  if (!LdClientPromise) {
    LdClientPromise = fnCreateRedisClient()
  }

  return LdClientPromise
}

export const fnCacheGet = async (
  iKey: string,
): Promise<string | null> => {
  const LdRedis = await fnGetRedisClient()

  if (LdRedis) {
    return LdRedis.get(iKey)
  }

  const LdItem = LdMemoryCache.get(iKey)

  if (!LdItem || Date.now() > LdItem.expiresAt) {
    LdMemoryCache.delete(iKey)
    return null
  }

  return LdItem.value
}

export const fnCacheSet = async (
  iKey: string,
  iValue: string,
  iTtlSeconds: number,
): Promise<void> => {
  const LdRedis = await fnGetRedisClient()

  if (LdRedis) {
    await LdRedis.set(iKey, iValue, "EX", iTtlSeconds)
    return
  }

  LdMemoryCache.set(iKey, {
    value: iValue,
    expiresAt: Date.now() + iTtlSeconds * 1000,
  })
}