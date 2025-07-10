
# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## One-Time Firebase Setup

Your application uses Firebase services like Authentication, Firestore, and Storage. While most setup is handled by code, some services require a one-time activation in the Firebase Console.

### Activating Cloud Firestore (Database)

Before your app can save any user data (like profiles or settings), you must activate Firestore.

1.  **Go to the Firebase Console**: [console.firebase.google.com](https://console.firebase.google.com/)
2.  **Select your project**: `marketmaestro-6dcc0`
3.  In the left-hand menu, go to **Build > Firestore Database**.
4.  Click the **"Create database"** button.
5.  You will be asked about security rules. Choose **"Start in production mode"** and click **"Next"**. We have already defined the necessary security rules in `firestore.rules`.
6.  You will be asked to choose a location for your database. The default location is usually fine. Click **"Enable"**.

After a minute, your database will be ready.

### Activating Firebase Storage

Before you can upload files (like images for posts), you must activate the Storage bucket for your project.

1.  **Go to the Firebase Console**: [console.firebase.google.com](https://console.firebase.google.com/)
2.  **Select your project**: `marketmaestro-6dcc0`
3.  In the left-hand menu, go to **Build > Storage**.
4.  Click the **"Get started"** button.
5.  You will be asked about security rules. Choose **"Start in production mode"** and click **"Next"**. We will update these rules with code later.
6.  You will be asked to choose a location for your bucket. The default location is usually fine. Click **"Done"**.

After a minute, your Storage bucket will be ready. You will then be able to see your bucket URL (e.g., `gs://marketmaestro-6dcc0.appspot.com`) and proceed with any command-line configurations for storage rules or CORS.
