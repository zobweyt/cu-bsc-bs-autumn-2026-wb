import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerAppTool } from '@modelcontextprotocol/ext-apps/server';
import { z } from 'zod';
import { findProduct, productView, productLine } from '../../store/catalog.js';
import { favoriteIds, setFavorite } from '../../store/favorites.js';
import { ProductSchema } from '../schemas.js';
import { UI } from '../resources.js';

function favorites() {
  return favoriteIds()
    .map((id) => findProduct(id))
    .filter((p) => p !== undefined);
}

export function registerFavoriteTools(server: McpServer) {
  // Поставить или снять отметку «в избранном» (модель и сердечко на карточке)
  registerAppTool(
    server,
    'favorites_toggle',
    {
      description:
        'Добавить товар в избранное или убрать из него. on=true — добавить, on=false — убрать, без on — переключить. ' +
        'Показывает обновлённый список избранного.',
      inputSchema: z.object({
        id: z.string().describe('ID товара'),
        on: z.boolean().optional().describe('true — добавить, false — убрать; если не задано — переключить'),
      }),
      outputSchema: z.object({ id: z.string(), favorite: z.boolean(), favorites: z.array(ProductSchema) }),
      _meta: { ui: { resourceUri: UI.favorites } },
    },
    async (args: { id: string; on?: boolean }) => {
      const product = findProduct(args.id);
      if (!product) {
        return { isError: true, content: [{ type: 'text' as const, text: 'Товар не найден: ' + args.id }] };
      }
      const favorite = setFavorite(args.id, args.on);
      const list = favorites();
      return {
        content: [
          {
            type: 'text' as const,
            text: `${favorite ? 'Добавлено в избранное' : 'Убрано из избранного'}: ${product.title}. В избранном: ${list.length}.`,
          },
        ],
        structuredContent: { id: args.id, favorite, favorites: list.map(productView) },
      };
    },
  );

  // Показать избранное
  registerAppTool(
    server,
    'show_favorites',
    {
      description: 'Показать избранное: товары, которые покупатель отметил сердечком, с ценой, рейтингом и кнопкой «В корзину».',
      inputSchema: z.object({}),
      outputSchema: z.object({ favorites: z.array(ProductSchema) }),
      _meta: { ui: { resourceUri: UI.favorites } },
    },
    async () => {
      const list = favorites();
      return {
        content: [
          {
            type: 'text' as const,
            text: list.length ? `В избранном: ${list.length}.\n` + list.map((p) => productLine(p)).join('\n') : 'В избранном пока пусто',
          },
        ],
        structuredContent: { favorites: list.map(productView) },
      };
    },
  );
}
