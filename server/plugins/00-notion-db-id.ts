/**
 * `nuxt.config.ts` reads `NOTION_DB_ID` when the image is built, so the image holds an empty value. Take it from the
 * container environment at start-up instead, so `NOTION_DB_ID` is the only variable that carries the database map.
 */
export default defineNitroPlugin(() => {
  const config = useRuntimeConfig()
  if (process.env.NOTION_DB_ID) config.private.notionDbId = process.env.NOTION_DB_ID
})
