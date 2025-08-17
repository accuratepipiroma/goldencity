# 🚀 MongoDB Atlas Setup - Quick Guide (2025)

## Step 1: Create MongoDB Atlas Account
1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Get started free"
3. Sign up with your email

## Step 2: Create Free Cluster (M0 Sandbox)
1. Click "Build a Database"
2. Choose "M0 Sandbox" (FREE)
3. Select AWS / us-east-1 region
4. Name: `goldencity`
5. Click "Create"

## Step 3: Setup Database User
1. Go to "Database Access" → "Add New Database User"
2. Username: `goldencity-demo`
3. Password: `GoldenCity2025`
4. Built-in Role: "Read and write to any database"
5. Click "Add User"

## Step 4: Setup Network Access
1. Go to "Network Access" → "Add IP Address"
2. Click "Allow Access from Anywhere" (0.0.0.0/0)
3. Click "Confirm"

## Step 5: Get Connection String
1. Go to "Database" → Click "Connect"
2. Choose "Connect your application"
3. Copy connection string
4. It should look like:
   ```
   mongodb+srv://goldencity-demo:GoldenCity2025@goldencity.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

## Step 6: Update .env File
Replace the connection string in `.env` with your real one:
```
MONGO_URI=mongodb+srv://goldencity-demo:GoldenCity2025@goldencity.xxxxx.mongodb.net/goldencity-notes?retryWrites=true&w=majority
```

## Test Connection
Run `npm start` and look for:
```
✅ [DATABASE] MongoDB Atlas Connected: goldencity-shard-00-02.xxxxx.mongodb.net:27017
```

---
**This will provide a real cloud database for professional demonstration.**
