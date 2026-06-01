redis = None


def set_redis(redis_instance):
    global redis
    redis = redis_instance


async def get_cache(key: str):
    value = await redis.get(key)
    return value.decode("utf-8") if value else None


async def set_cache(key: str, value: str, expire: int = 60):
    await redis.set(key, value, ex=expire)
