export const getLocalDateString = (d: Date = new Date(), timezone: string = "Asia/Ho_Chi_Minh") => {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  return formatter.format(d);
};

export const getYesterdayDateString = (d: Date = new Date(), timezone: string = "Asia/Ho_Chi_Minh") => {
  const yesterday = new Date(d);
  yesterday.setDate(d.getDate() - 1);
  return getLocalDateString(yesterday, timezone);
};

export const updateUserStreak = async (user: any) => {
  const timezone = user.get("timezone") || "Asia/Ho_Chi_Minh";
  const today = getLocalDateString(new Date(), timezone);
  const yesterday = getYesterdayDateString(new Date(), timezone);
  const lastActiveDate = user.get("lastActiveDate");
  let streakCount = Number(user.get("streakCount") || 0);

  if (!lastActiveDate) {
    streakCount = 1;
    await user.update({ streakCount, lastActiveDate: today });
  } else if (lastActiveDate === today) {
    // Already active today, do nothing
  } else if (lastActiveDate === yesterday) {
    streakCount += 1;
    await user.update({ streakCount, lastActiveDate: today });
  } else {
    // Streak broken (more than 1 day missed)
    streakCount = 1;
    await user.update({ streakCount, lastActiveDate: today });
  }
  return streakCount;
};

export const getCurrentStreak = (user: any) => {
  const timezone = user.get("timezone") || "Asia/Ho_Chi_Minh";
  const today = getLocalDateString(new Date(), timezone);
  const yesterday = getYesterdayDateString(new Date(), timezone);
  const lastActiveDate = user.get("lastActiveDate");
  const streakCount = Number(user.get("streakCount") || 0);

  if (!lastActiveDate) {
    return {
      streak: 0,
      isCompletedToday: false
    };
  }

  if (lastActiveDate === today) {
    return {
      streak: streakCount,
      isCompletedToday: true
    };
  }

  if (lastActiveDate === yesterday) {
    return {
      streak: streakCount,
      isCompletedToday: false
    };
  }

  // lastActiveDate is before yesterday, streak is broken
  return {
    streak: 0,
    isCompletedToday: false
  };
};
