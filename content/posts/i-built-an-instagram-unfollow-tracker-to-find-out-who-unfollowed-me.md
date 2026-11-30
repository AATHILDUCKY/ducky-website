# I Built an Instagram Unfollow Tracker to Find Out Who Unfollowed Me

I'm a cybersecurity researcher and ethical hacker with two years of experience in web development. I recently started creating tech-related content on Instagram, and things have been going quite well. My videos are getting more views, I'm reaching more people, and my account is gradually growing.

But there's something I keep noticing. Almost every day, I lose a few followers. Sometimes, it's even my own friends and family.

So naturally, I got curious. **Who are the black sheep?** 😂

I wanted to know who unfollowed me and which of the people I follow don't follow me back. Since I have a background in web development, I decided to build my own tool for it.

## Building my own Instagram unfollow tracker

I built a desktop application using three technologies:

| Technology | Purpose |
| --- | --- |
| React.js | User interface |
| Electron | Cross-platform desktop application |
| SQLite | Storing follower data and tracking history |

I also built the application for **Windows, macOS and Linux**, so it isn't limited to a single operating system.

## How the application works

The application uses the followers and following data exported directly from Instagram. The process is pretty simple:

- Open Instagram and go to **Settings**.

- Search for **Export your information**.

- Select only the **Followers and following** data.

- Export the selected information.

- Import the downloaded data into my desktop application.

I can repeat this process every week. The application compares the imported data with previous records, allowing me to see what has changed since my last import.

## What I can track

### Who unfollowed me?

By comparing my previous followers list with the latest one, I can identify accounts that are no longer following me.

### Who unfollowed me and followed me again?

This was something I also wanted to track. If someone unfollows me and later follows me again, I can keep track of those changes and see how many times they have unfollowed me across my recorded imports.

### Who doesn't follow me back?

There are people I follow on Instagram, but do they follow me back? The application compares my followers and following lists to find those accounts.

> The tracking is based on the data I import. If someone follows and unfollows me between two imports, that activity may not be captured.

## GitHub repository

I've shared the project on GitHub. If you're curious about how I built it or want to explore the code, you can find it here:

**[Instagram Unfollow Tracking — GitHub](https://github.com/AATHILDUCKY/instagram-unfollow-tracking)**

You can also clone the repository:

</>bash

```hljs
git clone https://github.com/AATHILDUCKY/instagram-unfollow-tracking.git
```

## Final thoughts

This project started with a simple question about my own Instagram account. Instead of manually checking my followers every week, I now have an application that helps me keep track of those changes.

And yes, I finally have a way to find out who the black sheep are. 😂
