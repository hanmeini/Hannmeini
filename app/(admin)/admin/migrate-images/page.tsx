"use client";

import { useState } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { uploadToCloudinary } from "@/lib/cloudinary";

export default function ImageMigrationPage() {
  const [logs, setLogs] = useState<string[]>([]);
  const [isMigrating, setIsMigrating] = useState(false);

  const addLog = (message: string) => {
    setLogs((prev) => [
      ...prev,
      `${new Date().toLocaleTimeString()} - ${message}`,
    ]);
  };

  const migrateCollection = async (
    collectionName: string,
    imageField = "image_url"
  ) => {
    addLog(`Starting migration for ${collectionName}...`);
    try {
      const querySnapshot = await getDocs(collection(db, collectionName));

      for (const document of querySnapshot.docs) {
        const data = document.data() as Record<string, unknown>;
        const currentImage = data[imageField];

        if (
          typeof currentImage === "string" &&
          currentImage &&
          !currentImage.includes("cloudinary.com")
        ) {
          addLog(`Migrating image for ${document.id}...`);
          try {
            const newUrl = await uploadToCloudinary(currentImage);

            await updateDoc(doc(db, collectionName, document.id), {
              [imageField]: newUrl,
            });

            addLog(`Success: ${document.id} -> ${newUrl}`);
          } catch (err) {
            const errMsg = err instanceof Error ? err.message : "Unknown error";
            addLog(`Failed to migrate ${document.id}: ${errMsg}`);
          }
        } else {
          addLog(`Skipping ${document.id} (No image or already migrated)`);
        }
      }
      addLog(`Completed ${collectionName}.`);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Unknown error";
      addLog(`Error accessing ${collectionName}: ${errMsg}`);
    }
  };

  const handleMigration = async () => {
    if (
      !confirm(
        "This will upload all existing images from Supabase URL to Cloudinary and update Firestore. Ensure Cloudinary settings are correct. Continue?"
      )
    ) {
      return;
    }

    setIsMigrating(true);
    setLogs([]);

    await migrateCollection("projects", "image_url");
    await migrateCollection("certificates", "image_url");

    setIsMigrating(false);
    addLog("All image migrations finished.");
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Migrate Images to Cloudinary</h1>

      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
        <p className="font-bold">Important:</p>
        <p>
          Ensure <code>NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code> and{" "}
          <code>NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET</code> are set in{" "}
          <code>.env</code>.
        </p>
        <p>
          The Preset must be <strong>Unsigned</strong>.
        </p>
      </div>

      <button
        type="button"
        onClick={handleMigration}
        disabled={isMigrating}
        className="bg-purple-600 text-white px-6 py-3 rounded-md font-bold disabled:bg-gray-400 hover:bg-purple-700 transition cursor-pointer"
      >
        {isMigrating ? "Migrating Images..." : "Start Image Migration"}
      </button>

      <div className="mt-8 bg-black text-green-400 p-4 rounded-md h-96 overflow-y-auto font-mono text-sm">
        {logs.length === 0 ? (
          <p className="text-gray-500">Logs will appear here...</p>
        ) : (
          logs.map((log, index) => <div key={index}>{log}</div>)
        )}
      </div>
    </div>
  );
}
