import { User } from "../models/user.model.js";
import MessageRequest from "../models/messageRequest.model.js";

const STATS_CACHE_MS = 60 * 1000;
let cachedStats = null;
let cacheExpiresAt = 0;

export const getCommunityStats = async (_req, res) => {
  const now = Date.now();
  res.set("Cache-Control", "public, max-age=30");
  if (cachedStats && now < cacheExpiresAt) {
    return res.status(200).json(cachedStats);
  }

  try {
    const [accountsCreated, acceptedConnections] = await Promise.all([
      User.countDocuments({}),
      MessageRequest.countDocuments({ status: "accepted" }),
    ]);
    cachedStats = { accountsCreated, acceptedConnections };
    cacheExpiresAt = Date.now() + STATS_CACHE_MS;
    return res.status(200).json(cachedStats);
  } catch (error) {
    console.error("Error in getCommunityStats:", error.message);
    return res.status(500).json({ message: "Unable to load community stats" });
  }
};
