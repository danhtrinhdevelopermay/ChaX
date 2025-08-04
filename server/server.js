import express from 'express';
import cors from 'cors';
import path from 'path';
import { db } from './db.js';
import { users, posts, likes, comments, friends, gameSessions, leaderboards } from '../shared/schema.js';
import { eq, desc, sql, and } from 'drizzle-orm';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API Routes

// Users
app.post('/api/users', async (req, res) => {
  try {
    const userData = req.body;
    const [user] = await db.insert(users).values(userData).returning();
    res.json(user);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

app.get('/api/users/:firebaseUid', async (req, res) => {
  try {
    const { firebaseUid } = req.params;
    const [user] = await db.select().from(users).where(eq(users.firebaseUid, firebaseUid));
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const [updatedUser] = await db
      .update(users)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(users.id, parseInt(id)))
      .returning();
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Posts
app.post('/api/posts', async (req, res) => {
  try {
    const postData = req.body;
    const [post] = await db.insert(posts).values(postData).returning();
    res.json(post);
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

app.get('/api/posts', async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const allPosts = await db
      .select({
        id: posts.id,
        title: posts.title,
        content: posts.content,
        imageUrl: posts.imageUrl,
        gameType: posts.gameType,
        score: posts.score,
        achievements: posts.achievements,
        likesCount: posts.likesCount,
        commentsCount: posts.commentsCount,
        createdAt: posts.createdAt,
        user: {
          id: users.id,
          displayName: users.displayName,
          photoURL: users.photoURL,
          username: users.username,
          level: users.level
        }
      })
      .from(posts)
      .leftJoin(users, eq(posts.userId, users.id))
      .orderBy(desc(posts.createdAt))
      .limit(parseInt(limit))
      .offset(parseInt(offset));
    
    res.json(allPosts);
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

app.get('/api/posts/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const userPosts = await db
      .select()
      .from(posts)
      .where(eq(posts.userId, parseInt(userId)))
      .orderBy(desc(posts.createdAt));
    res.json(userPosts);
  } catch (error) {
    console.error('Error fetching user posts:', error);
    res.status(500).json({ error: 'Failed to fetch user posts' });
  }
});

// Likes
app.post('/api/likes', async (req, res) => {
  try {
    const { userId, postId } = req.body;
    
    // Check if like already exists
    const existingLike = await db
      .select()
      .from(likes)
      .where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
    
    if (existingLike.length > 0) {
      // Unlike - remove like
      await db
        .delete(likes)
        .where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
      
      // Decrease likes count
      await db
        .update(posts)
        .set({ likesCount: sql`${posts.likesCount} - 1` })
        .where(eq(posts.id, postId));
      
      res.json({ liked: false });
    } else {
      // Like - add like
      await db.insert(likes).values({ userId, postId });
      
      // Increase likes count
      await db
        .update(posts)
        .set({ likesCount: sql`${posts.likesCount} + 1` })
        .where(eq(posts.id, postId));
      
      res.json({ liked: true });
    }
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

// Comments
app.post('/api/comments', async (req, res) => {
  try {
    const commentData = req.body;
    const [comment] = await db.insert(comments).values(commentData).returning();
    
    // Increase comments count
    await db
      .update(posts)
      .set({ commentsCount: sql`${posts.commentsCount} + 1` })
      .where(eq(posts.id, commentData.postId));
    
    res.json(comment);
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

app.get('/api/comments/post/:postId', async (req, res) => {
  try {
    const { postId } = req.params;
    const postComments = await db
      .select({
        id: comments.id,
        content: comments.content,
        createdAt: comments.createdAt,
        user: {
          id: users.id,
          displayName: users.displayName,
          photoURL: users.photoURL,
          username: users.username
        }
      })
      .from(comments)
      .leftJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.postId, parseInt(postId)))
      .orderBy(desc(comments.createdAt));
    
    res.json(postComments);
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// Game Sessions
app.post('/api/game-sessions', async (req, res) => {
  try {
    const sessionData = req.body;
    const [session] = await db.insert(gameSessions).values(sessionData).returning();
    
    // Update user experience and level
    const [user] = await db.select().from(users).where(eq(users.id, sessionData.userId));
    if (user) {
      const newExperience = user.experience + Math.floor(sessionData.score / 10);
      const newLevel = Math.floor(newExperience / 1000) + 1;
      const coinsEarned = Math.floor(sessionData.score / 100);
      
      await db
        .update(users)
        .set({
          experience: newExperience,
          level: newLevel,
          coins: user.coins + coinsEarned
        })
        .where(eq(users.id, sessionData.userId));
    }
    
    // Update leaderboard
    const existingRecord = await db
      .select()
      .from(leaderboards)
      .where(and(
        eq(leaderboards.userId, sessionData.userId),
        eq(leaderboards.gameType, sessionData.gameType)
      ));
    
    if (existingRecord.length === 0 || existingRecord[0].bestScore < sessionData.score) {
      if (existingRecord.length === 0) {
        await db.insert(leaderboards).values({
          userId: sessionData.userId,
          gameType: sessionData.gameType,
          bestScore: sessionData.score
        });
      } else {
        await db
          .update(leaderboards)
          .set({ bestScore: sessionData.score, updatedAt: new Date() })
          .where(and(
            eq(leaderboards.userId, sessionData.userId),
            eq(leaderboards.gameType, sessionData.gameType)
          ));
      }
    }
    
    res.json(session);
  } catch (error) {
    console.error('Error creating game session:', error);
    res.status(500).json({ error: 'Failed to create game session' });
  }
});

// Leaderboards
app.get('/api/leaderboards/:gameType', async (req, res) => {
  try {
    const { gameType } = req.params;
    const { limit = 10 } = req.query;
    
    const leaderboard = await db
      .select({
        rank: sql`ROW_NUMBER() OVER (ORDER BY ${leaderboards.bestScore} DESC)`,
        bestScore: leaderboards.bestScore,
        updatedAt: leaderboards.updatedAt,
        user: {
          id: users.id,
          displayName: users.displayName,
          photoURL: users.photoURL,
          username: users.username,
          level: users.level
        }
      })
      .from(leaderboards)
      .leftJoin(users, eq(leaderboards.userId, users.id))
      .where(eq(leaderboards.gameType, gameType))
      .orderBy(desc(leaderboards.bestScore))
      .limit(parseInt(limit));
    
    res.json(leaderboard);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Friends
app.post('/api/friends', async (req, res) => {
  try {
    const { userId, friendId } = req.body;
    const [friendship] = await db.insert(friends).values({
      userId,
      friendId,
      status: 'pending'
    }).returning();
    res.json(friendship);
  } catch (error) {
    console.error('Error sending friend request:', error);
    res.status(500).json({ error: 'Failed to send friend request' });
  }
});

app.put('/api/friends/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const [updatedFriendship] = await db
      .update(friends)
      .set({ status })
      .where(eq(friends.id, parseInt(id)))
      .returning();
    res.json(updatedFriendship);
  } catch (error) {
    console.error('Error updating friendship:', error);
    res.status(500).json({ error: 'Failed to update friendship' });
  }
});

app.get('/api/friends/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const userFriends = await db
      .select({
        id: friends.id,
        status: friends.status,
        createdAt: friends.createdAt,
        friend: {
          id: users.id,
          displayName: users.displayName,
          photoURL: users.photoURL,
          username: users.username,
          level: users.level
        }
      })
      .from(friends)
      .leftJoin(users, eq(friends.friendId, users.id))
      .where(eq(friends.userId, parseInt(userId)));
    
    res.json(userFriends);
  } catch (error) {
    console.error('Error fetching friends:', error);
    res.status(500).json({ error: 'Failed to fetch friends' });
  }
});

// Serve static files from dist
app.use(express.static('dist'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Catch all handler for SPA
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ error: 'API endpoint not found' });
  } else {
    res.sendFile(path.join(process.cwd(), 'dist', 'index.html'));
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});