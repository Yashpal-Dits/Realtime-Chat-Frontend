import type { User, Friend, Conversation, Message } from '../types';

// ═══════════════════════════════════════════════════════════════════════════════
//  MOCK USERS
// ═══════════════════════════════════════════════════════════════════════════════

export const MOCK_CURRENT_USER: User = {
  id: 'u-self-001',
  email: 'demo@pulse.chat',
  username: 'alex_demo',
  displayName: 'Alex Morgan',
  avatarUrl: 'https://images.pexels.com/photos/14950779/pexels-photo-14950779.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=150&w=150',
  bio: '✨ Building the future of messaging — one Pulse at a time.',
  isVerified: true,
  createdAt: '2024-09-01T10:00:00Z',
  updatedAt: '2025-06-10T08:30:00Z',
};

export const MOCK_USERS: User[] = [
  {
    id: 'u-002',
    email: 'sarah@example.com',
    username: 'sarah_chen',
    displayName: 'Sarah Chen',
    avatarUrl: 'https://images.pexels.com/photos/33680700/pexels-photo-33680700.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=150&w=150',
    bio: 'Product Designer ✏️',
    isVerified: true,
    createdAt: '2024-10-05T12:00:00Z',
    updatedAt: '2025-06-09T14:00:00Z',
  },
  {
    id: 'u-003',
    email: 'marcus@example.com',
    username: 'marcus_r',
    displayName: 'Marcus Rivera',
    avatarUrl: 'https://images.pexels.com/photos/36434829/pexels-photo-36434829.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=150&w=150',
    bio: 'Startup founder 🚀 Coffee lover ☕',
    isVerified: true,
    createdAt: '2024-08-20T09:00:00Z',
    updatedAt: '2025-06-10T07:00:00Z',
  },
  {
    id: 'u-004',
    email: 'amara@example.com',
    username: 'dr_amara',
    displayName: 'Dr. Amara Okafor',
    avatarUrl: 'https://images.pexels.com/photos/37272329/pexels-photo-37272329.png?auto=compress&cs=tinysrgb&dpr=2&h=150&w=150',
    bio: 'Healthcare & AI researcher 🩺',
    isVerified: true,
    createdAt: '2024-11-01T08:00:00Z',
    updatedAt: '2025-06-08T11:00:00Z',
  },
  {
    id: 'u-005',
    email: 'jordan@example.com',
    username: 'jordankim',
    displayName: 'Jordan Kim',
    avatarUrl: 'https://images.pexels.com/photos/3989936/pexels-photo-3989936.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=150&w=150',
    bio: 'Content creator & photographer 📸',
    isVerified: true,
    createdAt: '2024-07-15T06:00:00Z',
    updatedAt: '2025-06-10T09:00:00Z',
  },
  {
    id: 'u-006',
    email: 'elena@example.com',
    username: 'elena_v',
    displayName: 'Elena Vasquez',
    avatarUrl: 'https://images.pexels.com/photos/5257303/pexels-photo-5257303.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=150&w=150',
    bio: 'CS student @ MIT 🎓',
    isVerified: true,
    createdAt: '2025-01-10T15:00:00Z',
    updatedAt: '2025-06-10T06:00:00Z',
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
//  MOCK FRIENDS
// ═══════════════════════════════════════════════════════════════════════════════

export const MOCK_FRIENDS: Friend[] = MOCK_USERS.map((u, i) => ({
  ...u,
  friendshipId: `fr-${i + 1}`,
  status: i < 3 ? ('online' as const) : ('offline' as const),
  lastSeenAt: i >= 3 ? new Date(Date.now() - (i + 1) * 3600000).toISOString() : undefined,
}));

// ═══════════════════════════════════════════════════════════════════════════════
//  HELPER – deterministic timestamps relative to *now*
// ═══════════════════════════════════════════════════════════════════════════════

function minutesAgo(m: number) {
  return new Date(Date.now() - m * 60000).toISOString();
}

function hoursAgo(h: number) {
  return new Date(Date.now() - h * 3600000).toISOString();
}

function daysAgo(d: number) {
  return new Date(Date.now() - d * 86400000).toISOString();
}

// ═══════════════════════════════════════════════════════════════════════════════
//  MOCK CONVERSATIONS
// ═══════════════════════════════════════════════════════════════════════════════

function member(userId: string, role: 'owner' | 'admin' | 'member' = 'member') {
  const u = userId === MOCK_CURRENT_USER.id
    ? MOCK_CURRENT_USER
    : MOCK_USERS.find((x) => x.id === userId);
  return {
    userId,
    user: u,
    role,
    joinedAt: daysAgo(30),
    isMuted: false,
  };
}

export const MOCK_CONVERSATIONS: Conversation[] = [
  // 1  Direct – Sarah Chen (online)
  {
    id: 'conv-001',
    type: 'direct',
    members: [member(MOCK_CURRENT_USER.id, 'member'), member('u-002')],
    unreadCount: 2,
    createdAt: daysAgo(14),
    updatedAt: minutesAgo(3),
    lastMessage: {
      id: 'msg-001-f',
      conversationId: 'conv-001',
      senderId: 'u-002',
      sender: MOCK_USERS[0],
      type: 'text',
      content: 'The new design system is coming together really well! 🎨',
      reactions: [],
      isPinned: false,
      isEdited: false,
      isDeleted: false,
      readBy: ['u-002'],
      createdAt: minutesAgo(3),
      updatedAt: minutesAgo(3),
    },
  },
  // 2  Group – The Squad
  {
    id: 'conv-002',
    type: 'group',
    name: 'The Squad 🔥',
    description: 'Our main hangout 🎉',
    members: [
      member(MOCK_CURRENT_USER.id, 'owner'),
      member('u-002'),
      member('u-003'),
      member('u-005'),
    ],
    unreadCount: 5,
    createdAt: daysAgo(60),
    updatedAt: minutesAgo(12),
    lastMessage: {
      id: 'msg-002-g',
      conversationId: 'conv-002',
      senderId: 'u-003',
      sender: MOCK_USERS[1],
      type: 'text',
      content: 'Anyone up for a video call tonight? 🎮',
      reactions: [{ emoji: '🔥', userId: 'u-005', createdAt: minutesAgo(10) }],
      isPinned: false,
      isEdited: false,
      isDeleted: false,
      readBy: ['u-003', 'u-005'],
      createdAt: minutesAgo(12),
      updatedAt: minutesAgo(12),
    },
  },
  // 3  Direct – Marcus Rivera (online)
  {
    id: 'conv-003',
    type: 'direct',
    members: [member(MOCK_CURRENT_USER.id), member('u-003')],
    unreadCount: 0,
    createdAt: daysAgo(30),
    updatedAt: hoursAgo(2),
    lastMessage: {
      id: 'msg-003-e',
      conversationId: 'conv-003',
      senderId: MOCK_CURRENT_USER.id,
      sender: MOCK_CURRENT_USER,
      type: 'text',
      content: "Let's sync up on the product roadmap tomorrow 📋",
      reactions: [{ emoji: '👍', userId: 'u-003', createdAt: hoursAgo(1) }],
      isPinned: false,
      isEdited: false,
      isDeleted: false,
      readBy: [MOCK_CURRENT_USER.id, 'u-003'],
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(2),
    },
  },
  // 4  Group – Work Projects
  {
    id: 'conv-004',
    type: 'group',
    name: 'Work Projects 💼',
    members: [
      member(MOCK_CURRENT_USER.id, 'admin'),
      member('u-002'),
      member('u-004'),
      member('u-006'),
    ],
    unreadCount: 1,
    createdAt: daysAgo(45),
    updatedAt: hoursAgo(4),
    lastMessage: {
      id: 'msg-004-d',
      conversationId: 'conv-004',
      senderId: 'u-004',
      sender: MOCK_USERS[2],
      type: 'text',
      content: "I've just pushed the latest API changes. Please review when you can 🙏",
      reactions: [],
      isPinned: false,
      isEdited: false,
      isDeleted: false,
      readBy: ['u-004'],
      createdAt: hoursAgo(4),
      updatedAt: hoursAgo(4),
    },
  },
  // 5  Direct – Dr. Amara (offline)
  {
    id: 'conv-005',
    type: 'direct',
    members: [member(MOCK_CURRENT_USER.id), member('u-004')],
    unreadCount: 0,
    createdAt: daysAgo(20),
    updatedAt: daysAgo(1),
    lastMessage: {
      id: 'msg-005-c',
      conversationId: 'conv-005',
      senderId: 'u-004',
      sender: MOCK_USERS[2],
      type: 'text',
      content: 'The research paper looks great, thanks for reviewing!',
      reactions: [],
      isPinned: false,
      isEdited: false,
      isDeleted: false,
      readBy: ['u-004', MOCK_CURRENT_USER.id],
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  },
  // 6  Direct – Jordan Kim (online)
  {
    id: 'conv-006',
    type: 'direct',
    members: [member(MOCK_CURRENT_USER.id), member('u-005')],
    unreadCount: 3,
    createdAt: daysAgo(7),
    updatedAt: minutesAgo(45),
    lastMessage: {
      id: 'msg-006-d',
      conversationId: 'conv-006',
      senderId: 'u-005',
      sender: MOCK_USERS[3],
      type: 'text',
      content: 'Check out these photos I just took at the rooftop! 📸✨',
      reactions: [],
      isPinned: false,
      isEdited: false,
      isDeleted: false,
      readBy: ['u-005'],
      createdAt: minutesAgo(45),
      updatedAt: minutesAgo(45),
    },
  },
  // 7  Direct – Elena Vasquez (offline)
  {
    id: 'conv-007',
    type: 'direct',
    members: [member(MOCK_CURRENT_USER.id), member('u-006')],
    unreadCount: 0,
    createdAt: daysAgo(3),
    updatedAt: hoursAgo(8),
    lastMessage: {
      id: 'msg-007-b',
      conversationId: 'conv-007',
      senderId: MOCK_CURRENT_USER.id,
      sender: MOCK_CURRENT_USER,
      type: 'text',
      content: 'Good luck on your finals! You got this 🎓💪',
      reactions: [{ emoji: '❤️', userId: 'u-006', createdAt: hoursAgo(7) }],
      isPinned: false,
      isEdited: false,
      isDeleted: false,
      readBy: [MOCK_CURRENT_USER.id, 'u-006'],
      createdAt: hoursAgo(8),
      updatedAt: hoursAgo(8),
    },
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
//  MOCK MESSAGE HISTORY  (per conversation)
// ═══════════════════════════════════════════════════════════════════════════════

function msg(
  id: string,
  convId: string,
  senderId: string,
  content: string,
  mins: number,
  extra: Partial<Message> = {},
): Message {
  const sender =
    senderId === MOCK_CURRENT_USER.id
      ? MOCK_CURRENT_USER
      : MOCK_USERS.find((u) => u.id === senderId);
  return {
    id,
    conversationId: convId,
    senderId,
    sender,
    type: 'text',
    content,
    reactions: [],
    isPinned: false,
    isEdited: false,
    isDeleted: false,
    readBy: [senderId],
    createdAt: minutesAgo(mins),
    updatedAt: minutesAgo(mins),
    ...extra,
  };
}

// Newest first  (the store prepends new messages; history is loaded newest-first)
export const MOCK_MESSAGES: Record<string, Message[]> = {
  'conv-001': [
    msg('m1-f', 'conv-001', 'u-002', 'The new design system is coming together really well! 🎨', 3),
    msg('m1-e', 'conv-001', 'u-002', 'I also added some micro-animations to the buttons 💫', 5),
    msg('m1-d', 'conv-001', MOCK_CURRENT_USER.id, 'That looks amazing! Can you share the Figma link?', 8),
    msg('m1-c', 'conv-001', 'u-002', 'Just finished the new component library ✨', 15),
    msg('m1-b', 'conv-001', MOCK_CURRENT_USER.id, "Hey Sarah! How's the design sprint going?", 20),
    msg('m1-a', 'conv-001', 'u-002', 'Hey Alex! Great to connect 👋', 60 * 24),
  ],
  'conv-002': [
    msg('m2-g', 'conv-002', 'u-003', 'Anyone up for a video call tonight? 🎮', 12, {
      reactions: [{ emoji: '🔥', userId: 'u-005', createdAt: minutesAgo(10) }],
    }),
    msg('m2-f', 'conv-002', 'u-005', "I'll bring the snacks virtually 🍕", 18),
    msg('m2-e', 'conv-002', MOCK_CURRENT_USER.id, "Count me in! Let's do 8pm?", 25),
    msg('m2-d', 'conv-002', 'u-002', 'Yesss, I need a break from work 😅', 30),
    msg('m2-c', 'conv-002', 'u-003', 'We should plan that hiking trip btw', 45),
    msg('m2-b', 'conv-002', MOCK_CURRENT_USER.id, 'Just saw the sunset photos from the group — stunning! 🌅', 90),
    msg('m2-a', 'conv-002', 'u-005', 'Welcome to the squad everyone! 🎉', 60 * 48),
  ],
  'conv-003': [
    msg('m3-e', 'conv-003', MOCK_CURRENT_USER.id, "Let's sync up on the product roadmap tomorrow 📋", 120, {
      reactions: [{ emoji: '👍', userId: 'u-003', createdAt: hoursAgo(1) }],
      readBy: [MOCK_CURRENT_USER.id, 'u-003'],
    }),
    msg('m3-d', 'conv-003', 'u-003', 'Sounds perfect! Morning works best for me', 125),
    msg('m3-c', 'conv-003', MOCK_CURRENT_USER.id, 'We should also discuss the new feature proposals', 130),
    msg('m3-b', 'conv-003', 'u-003', "The investor meeting went really well! They loved the demo 🎯", 180),
    msg('m3-a', 'conv-003', MOCK_CURRENT_USER.id, 'Hey Marcus! How did the pitch go?', 200),
  ],
  'conv-004': [
    msg('m4-d', 'conv-004', 'u-004', "I've just pushed the latest API changes. Please review when you can 🙏", 240),
    msg('m4-c', 'conv-004', 'u-006', 'The frontend integration is almost done! Running final tests 🧪', 300),
    msg('m4-b', 'conv-004', MOCK_CURRENT_USER.id, 'Great work team! Lets aim to ship by Friday 🚀', 360),
    msg('m4-a', 'conv-004', 'u-002', 'I uploaded the new mockups to the shared drive', 420),
  ],
  'conv-005': [
    msg('m5-c', 'conv-005', 'u-004', 'The research paper looks great, thanks for reviewing!', 60 * 24),
    msg('m5-b', 'conv-005', MOCK_CURRENT_USER.id, 'Left some comments on section 3, but overall excellent work 📝', 60 * 25),
    msg('m5-a', 'conv-005', 'u-004', 'Hey Alex, could you review the draft when you get a chance?', 60 * 30),
  ],
  'conv-006': [
    msg('m6-d', 'conv-006', 'u-005', 'Check out these photos I just took at the rooftop! 📸✨', 45),
    msg('m6-c', 'conv-006', 'u-005', 'The golden hour light was perfect today', 48),
    msg('m6-b', 'conv-006', 'u-005', 'Been experimenting with some new editing techniques', 50),
    msg('m6-a', 'conv-006', MOCK_CURRENT_USER.id, 'Your last reel was incredible! What camera did you use?', 120),
  ],
  'conv-007': [
    msg('m7-b', 'conv-007', MOCK_CURRENT_USER.id, 'Good luck on your finals! You got this 🎓💪', 480, {
      reactions: [{ emoji: '❤️', userId: 'u-006', createdAt: hoursAgo(7) }],
      readBy: [MOCK_CURRENT_USER.id, 'u-006'],
    }),
    msg('m7-a', 'conv-007', 'u-006', 'Thanks Alex! Week is going to be intense 😬📚', 500),
  ],
};

// ═══════════════════════════════════════════════════════════════════════════════
//  BOT / AUTO-REPLY  helpers
// ═══════════════════════════════════════════════════════════════════════════════

const AUTO_REPLIES: Record<string, string[]> = {
  'u-002': [
    'That sounds great! ✨',
    "I'll get right on it!",
    'Love it — let me iterate on that 🎨',
    'Totally agree! Pushing the update now',
    'Haha nice one 😄',
    'Let me check and get back to you',
  ],
  'u-003': [
    "Awesome, let's make it happen! 🚀",
    'Just sent you the details',
    "That's a solid plan 💡",
    'On it! Give me 10 min',
    'Great thinking — ship it!',
    'Interesting, tell me more 🤔',
  ],
  'u-004': [
    'Noted, thank you!',
    "I'll review it today 📝",
    'The data looks promising 📊',
    'Excellent point — updating now',
    'Let me consult the research 🔬',
    'Absolutely, sending over the notes',
  ],
  'u-005': [
    'Omg yes!! 📸',
    'That would be so cool!',
    "I'm totally down for that 🙌",
    'Just finished editing — looks fire 🔥',
    'Haha thanks!! 😊',
    'Let me grab my camera real quick',
  ],
  'u-006': [
    "Thanks so much! 🙏",
    "You're the best!",
    'On it — studying hard! 📚',
    'That makes total sense now',
    "I'll send my notes over 🎓",
    'Wish me luck! 🤞',
  ],
};

export function getAutoReply(userId: string): string {
  const replies = AUTO_REPLIES[userId] || ["That's interesting!", 'Got it! 👍', 'Thanks for sharing!'];
  return replies[Math.floor(Math.random() * replies.length)];
}

// ═══════════════════════════════════════════════════════════════════════════════
//  MOCK CREDENTIALS
// ═══════════════════════════════════════════════════════════════════════════════

export const MOCK_CREDENTIALS = {
  email: 'demo@pulse.chat',
  password: 'password',
};

let _msgCounter = 1000;
export function nextMsgId() {
  return `mock-msg-${++_msgCounter}`;
}
