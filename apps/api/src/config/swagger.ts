import swaggerJsdoc from 'swagger-jsdoc';

const swaggerDefinition = {
  openapi: '3.0.3',
  info: {
    title: 'Coy Discover API',
    version: '1.0.0',
    description: 'Privacy-first dating discovery REST API. Never exposes incoming unmatched likes.',
  },
  servers: [
    {
      url: '/api/v1',
      description: 'API v1 base path',
    },
  ],
  tags: [
    { name: 'Feed', description: 'Discover unswiped profiles' },
    { name: 'Swipe', description: 'Record LIKE or PASS decisions' },
    { name: 'Matches', description: 'Mutual matches only' },
    { name: 'Profiles', description: 'Public profile lookup, block and report' },
    { name: 'Chat', description: 'Messages between matched people' },
    { name: 'Me', description: 'Your own profile' },
    { name: 'Health', description: 'API and database health status' },
  ],
  paths: {
    '/feed': {
      get: {
        tags: ['Feed'],
        summary: 'Get unswiped discovery profiles',
        parameters: [
          {
            in: 'query',
            name: 'page',
            schema: { type: 'integer', minimum: 1, default: 1 },
          },
          {
            in: 'query',
            name: 'limit',
            schema: { type: 'integer', minimum: 1, maximum: 50, default: 20 },
          },
          { in: 'query', name: 'minAge', schema: { type: 'integer', minimum: 18, maximum: 99 } },
          { in: 'query', name: 'maxAge', schema: { type: 'integer', minimum: 18, maximum: 99 } },
          {
            in: 'query',
            name: 'city',
            description: 'Exact city name, letter case ignored',
            schema: { type: 'string' },
          },
          {
            in: 'query',
            name: 'interests',
            description: 'Comma separated list; a profile matches if it has any of them',
            schema: { type: 'string', example: 'Chess,Cooking' },
          },
        ],
        responses: {
          200: {
            description: 'Paginated unswiped public profiles',
          },
        },
      },
    },
    '/feed/filter-options': {
      get: {
        tags: ['Feed'],
        summary: 'Cities, interests and age range available for filtering',
        responses: { 200: { description: 'Filter options built from profiles you can still see' } },
      },
    },
    '/matches/{id}': {
      delete: {
        tags: ['Matches'],
        summary: 'Unmatch: removes the match and its chat',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Unmatched' }, 404: { description: 'Not your match' } },
      },
    },
    '/matches/{id}/messages': {
      get: {
        tags: ['Chat'],
        summary: 'The match and its messages, oldest first',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Conversation' }, 404: { description: 'Not your match' } },
      },
      post: {
        tags: ['Chat'],
        summary: 'Send a message (1 to 1000 characters)',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['body'],
                properties: { body: { type: 'string', minLength: 1, maxLength: 1000 } },
              },
            },
          },
        },
        responses: {
          201: { description: 'Message saved' },
          400: { description: 'Empty or too long' },
          404: { description: 'Not your match' },
        },
      },
    },
    '/matches/{id}/read': {
      post: {
        tags: ['Chat'],
        summary: 'Mark everything the other person sent as read',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Number of messages marked' } },
      },
    },
    '/profiles/{id}/block': {
      post: {
        tags: ['Profiles'],
        summary: 'Block a profile: it never appears again and any match is removed',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Blocked' },
          403: { description: 'Cannot block yourself' },
          404: { description: 'Profile not found' },
        },
      },
    },
    '/profiles/{id}/report': {
      post: {
        tags: ['Profiles'],
        summary: 'Report a profile (also blocks it)',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['reason'],
                properties: {
                  reason: {
                    type: 'string',
                    enum: ['SPAM', 'FAKE_PROFILE', 'INAPPROPRIATE', 'HARASSMENT', 'OTHER'],
                  },
                  details: { type: 'string', maxLength: 500 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Reported and blocked' },
          400: { description: 'Invalid reason' },
        },
      },
    },
    '/me': {
      get: {
        tags: ['Me'],
        summary: 'Your own profile',
        responses: { 200: { description: 'Profile' } },
      },
      patch: {
        tags: ['Me'],
        summary: 'Edit your own profile (send only the fields you want to change)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', maxLength: 60 },
                  age: { type: 'integer', minimum: 18, maximum: 99 },
                  bio: { type: 'string', maxLength: 300 },
                  city: { type: 'string', nullable: true },
                  college: { type: 'string', nullable: true },
                  interests: {
                    type: 'array',
                    maxItems: 8,
                    items: { type: 'string', maxLength: 30 },
                  },
                  photo: { type: 'string', description: 'A /site/path or an https:// link' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Updated profile' },
          400: { description: 'Invalid values' },
        },
      },
    },
    '/swipe': {
      post: {
        tags: ['Swipe'],
        summary: 'Record LIKE or PASS on a profile',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['targetProfileId', 'action'],
                properties: {
                  targetProfileId: { type: 'string', example: 'profile-002' },
                  action: { type: 'string', enum: ['LIKE', 'PASS'] },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Swipe recorded and match evaluated' },
          400: { description: 'Validation error or self-swipe' },
          404: { description: 'Target profile not found' },
          409: { description: 'Duplicate swipe rejected' },
        },
      },
    },
    '/matches': {
      get: {
        tags: ['Matches'],
        summary: 'Get mutual matches for the current user',
        responses: {
          200: { description: 'List of mutual matches' },
        },
      },
    },
    '/profiles/{id}': {
      get: {
        tags: ['Profiles'],
        summary: 'Get public details for a profile',
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          200: { description: 'Public profile details' },
          404: { description: 'Profile not found' },
        },
      },
    },
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Check API and PostgreSQL health',
        responses: {
          200: { description: 'Service healthy' },
          503: { description: 'Database disconnected' },
        },
      },
    },
  },
};

export const swaggerSpec = swaggerJsdoc({
  definition: swaggerDefinition,
  apis: [],
});
