import { defineType, defineField } from 'sanity'

export const painting = defineType({
  name: 'painting',
  title: 'Pinturas',
  type: 'document',
  fields: [
    defineField({
      name: 'image',
      title: 'Imagen',
      type: 'image',
      options: {
        hotspot: true,
      },
      validation: (rule) => rule.required().error('Por favor sube una imagen de la pintura.'),
    }),
    defineField({
      name: 'title',
      title: 'Título (opcional)',
      type: 'string',
      description: 'Nombre de la obra (opcional).',
    }),
    defineField({
      name: 'technique',
      title: 'Técnica (opcional)',
      type: 'string',
      description: 'Ej. Acrílico sobre lienzo, Óleo, Acuarela.',
    }),
    defineField({
      name: 'dimensions',
      title: 'Medidas (opcional)',
      type: 'string',
      description: 'Ej. 60 × 80 cm.',
    }),
    defineField({
      name: 'price',
      title: 'Precio (opcional)',
      type: 'string',
      description: 'Ej. $4,500 MXN (déjalo vacío si prefieres cotizar por WhatsApp).',
    }),
    defineField({
      name: 'sold',
      title: 'Vendido',
      type: 'boolean',
      description: 'Actívalo cuando la pintura ya haya sido vendida.',
      initialValue: false,
    }),
    defineField({
      name: 'order',
      title: 'Orden',
      type: 'number',
      description: 'Número para controlar el orden (los números más pequeños aparecen primero).',
    }),
    defineField({
      name: 'showOnHome',
      title: 'Mostrar en carrusel de inicio',
      type: 'boolean',
      description: 'Si está activado, la pintura aparece también en la pantalla principal.',
      initialValue: true,
    }),
  ],
  orderings: [
    {
      title: 'Orden manual',
      name: 'orderAsc',
      by: [
        { field: 'order', direction: 'asc' },
        { field: '_createdAt', direction: 'desc' },
      ],
    },
    {
      title: 'Más recientes primero',
      name: 'createdAtDesc',
      by: [{ field: '_createdAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      media: 'image',
      order: 'order',
      showOnHome: 'showOnHome',
      sold: 'sold',
    },
    prepare({ title, media, order, showOnHome, sold }) {
      const orderText = order != null ? `Orden ${order}` : 'Sin orden'
      const homeText = showOnHome === false ? 'Solo galería' : 'Inicio + Galería'
      const statusText = sold ? ' · VENDIDO' : ''
      return {
        title: title || 'Sin título',
        subtitle: `${orderText} · ${homeText}${statusText}`,
        media,
      }
    },
  },
})
