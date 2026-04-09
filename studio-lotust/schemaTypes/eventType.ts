import {defineField, defineType} from 'sanity'
import {ImageUploadIcon} from './icons/ImageUploadIcon'
import {VideoIcon} from './icons/VideoIcon'

export const eventType = defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'title'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published At',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: [
          {title: 'Project', value: 'Project'},
          {title: 'Writing', value: 'Writing'},
          {title: 'Experiment (legacy)', value: 'Experiment'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      of: [
        {type: 'block'},
        defineField({
          name: 'imageBlock',
          title: 'Image',
          type: 'image',
          icon: ImageUploadIcon,
          options: {hotspot: true},
          fields: [
            defineField({
              name: 'alt',
              title: 'Alt text',
              type: 'string',
            }),
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
            }),
            defineField({
              name: 'displayMode',
              title: 'Display mode',
              type: 'string',
              initialValue: 'default',
              options: {
                layout: 'radio',
                list: [
                  {title: 'Default (full content width)', value: 'default'},
                  {title: 'Natural size (original pixel size)', value: 'natural'},
                  {title: 'Custom size', value: 'custom'},
                ],
              },
            }),
            defineField({
              name: 'customWidth',
              title: 'Custom width (px)',
              type: 'number',
              hidden: ({parent}) => parent?.displayMode !== 'custom',
              validation: (rule) => rule.min(1).integer(),
            }),
            defineField({
              name: 'customHeight',
              title: 'Custom height (px)',
              type: 'number',
              hidden: ({parent}) => parent?.displayMode !== 'custom',
              validation: (rule) => rule.min(1).integer(),
            }),
          ],
        }),
        {type: 'mux.video', title: 'Video', icon: VideoIcon},
      ],
    }),
  ],
})
