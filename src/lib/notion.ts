import { Client } from "@notionhq/client";
import { NotionAPI } from "notion-client";
import { ExtendedRecordMap } from "notion-types";
import { getBlockValue } from "notion-utils";
import { fillEmptyQuoteTitle } from "@/lib/fill-empty-quote-title";
import { Post } from "@/types";
import {
  PageObjectResponse,
  QueryDatabaseResponse,
} from "@notionhq/client/build/src/api-endpoints";

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

const notionX = new NotionAPI({
  activeUser: process.env.NOTION_ACTIVE_USER,
  authToken: process.env.NOTION_TOKEN_V2,
});

function buildPostFromPage(
  page: PageObjectResponse,
  slugOverride?: string
): Post {
  const { properties } = page;

  const title = properties.title as {
    type: "title";
    title: { plain_text: string }[];
  };
  const date = properties.date as { type: "date"; date: { start: string } };
  const description = properties.description as {
    type: "rich_text";
    rich_text: { plain_text: string }[];
  };
  const slug = properties.slug as {
    type: "rich_text";
    rich_text: { plain_text: string }[];
  };
  const tags = properties.tags as {
    type: "multi_select";
    multi_select: { name: string }[];
  };
  const status = properties.status as {
    type: "select";
    select: { name: string };
  };

  return {
    id: page.id,
    title: title.title[0]?.plain_text ?? "Untitled",
    date: date.date.start,
    description: description.rich_text[0]?.plain_text ?? "",
    slug: slugOverride ?? slug.rich_text[0]?.plain_text ?? "",
    tags: tags.multi_select.map((tag) => tag.name),
    status: status.select.name,
  } as Post;
}

export const getAllPostsFromNotion = async (): Promise<Post[]> => {
  const databaseId = process.env.NOTION_DATABASE_ID;

  if (!databaseId) {
    throw new Error("NOTION_DATABASE_ID is not defined");
  }

  const response: QueryDatabaseResponse = await notion.databases.query({
    database_id: databaseId,
    filter: {
      property: "status",
      select: {
        equals: "published",
      },
    },
    sorts: [
      {
        property: "date",
        direction: "descending",
      },
    ],
  });

  const pages = response.results.filter(
    (page): page is PageObjectResponse => "properties" in page
  );

  return pages.map((page) => buildPostFromPage(page));
};

// crdt_data는 Notion 동시 편집용 기록이라 렌더링에 쓰이지 않는데,
// recordMap이 클라이언트로 직렬화되면서 HTML 용량의 대부분을 차지한다.
function removeCrdtData(recordMap: ExtendedRecordMap): ExtendedRecordMap {
  Object.values(recordMap.block).forEach((blockWrapper) => {
    const block = getBlockValue(blockWrapper?.value);
    if (block) Reflect.deleteProperty(block, "crdt_data");
  });

  return recordMap;
}

export const getPostRecordMap = async (
  pageId: string
): Promise<ExtendedRecordMap> => {
  const maxAttempts = 3;
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      // getCustomEmojis는 authToken을 공식 API(api.notion.com)에 Bearer로 보낸다.
      // 여기 authToken은 token_v2 쿠키라 인증에 실패하므로 기본값(false)을 명시해 둔다.
      const recordMap = await notionX.getPage(pageId, {
        fetchCustomEmojis: false,
      });
      return fillEmptyQuoteTitle(removeCrdtData(recordMap));
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
      }
    }
  }
  throw lastError ?? new Error(`Failed to fetch recordMap for ${pageId}`);
};

export const getUnlistedPostBySlugFromNotion = async (
  slug: string
): Promise<Post | null> => {
  const databaseId = process.env.NOTION_DATABASE_ID;

  if (!databaseId) {
    throw new Error("NOTION_DATABASE_ID is not defined");
  }

  const response: QueryDatabaseResponse = await notion.databases.query({
    database_id: databaseId,
    filter: {
      and: [
        {
          property: "slug",
          rich_text: {
            equals: slug,
          },
        },
        {
          property: "status",
          select: {
            equals: "unlisted",
          },
        },
      ],
    },
  });

  if (response.results.length === 0) {
    return null;
  }

  const page = response.results[0];
  if (!("properties" in page)) {
    return null;
  }

  return buildPostFromPage(page as PageObjectResponse, slug);
};
