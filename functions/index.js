const { randomInt } = require("node:crypto");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { https, firestore } = require("firebase-functions/v1");
initializeApp();
const db = getFirestore();
const rooms = db.collection("rooms");
const codes = db.collection("invites");
const secrets = db.collection("roomSecrets");
const timestamp = () => FieldValue.serverTimestamp();
const deny = () => {
  throw new https.HttpsError("permission-denied", "Room unavailable");
};

function inviteCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 12 }, () => chars[randomInt(chars.length)]).join(
    "",
  );
}
function membership(tx, room, uid, action) {
  const members = room.get("members");
  const joining = action === "join";
  if (members.includes(uid) === joining) return;
  tx.update(room.ref, {
    members: joining ? [...members, uid] : members.filter((id) => id !== uid),
  });
  tx.create(room.ref.collection("messages").doc(), {
    senderId: uid,
    event: action,
    createdAt: timestamp(),
  });
}

async function leave(tx, list, uid, remove) {
  // Read all private codes before staging any writes (including multi-room logout).
  const closing = list.filter((r) => remove || r.get("members").length === 1);
  const keys = await Promise.all(closing.map((r) => tx.get(secrets.doc(r.id))));
  for (const key of keys) {
    tx.delete(codes.doc(key.get("code")));
    tx.delete(key.ref);
    tx.delete(rooms.doc(key.id));
  }
  for (const room of list)
    if (!closing.includes(room)) membership(tx, room, uid, "leave");
}
async function checkAttempts(uid) {
  const ref = db.collection("joinAttempts").doc(uid);
  await db.runTransaction(async (tx) => {
    const previous = (await tx.get(ref)).data();
    const now = Date.now();
    const start =
      previous && now - previous.start < 60000 ? previous.start : now;
    const count = previous?.start === start ? previous.count + 1 : 1;
    if (count > 12)
      throw new https.HttpsError("resource-exhausted", "Try later");
    tx.set(ref, { start, count });
  });
}

exports.manageRoom = https.onCall(async (data, context) => {
  if (
    !process.env.FIRESTORE_EMULATOR_HOST ||
    context.auth?.token.firebase?.sign_in_provider !== "anonymous"
  )
    deny();
  const uid = context.auth.uid;
  const { action, id, name, avatar, code } = data || {};
  if (action === "join") await checkAttempts(uid);
  return db.runTransaction(async (tx) => {
    if (!(await tx.get(db.collection("users").doc(uid))).exists) deny();
    switch (action) {
      case "create": {
        if (
          typeof name !== "string" ||
          !name.trim() ||
          name.length > 32 ||
          !Number.isInteger(avatar) ||
          avatar < 0 ||
          avatar >= 6
        )
          deny();
        const room = rooms.doc(),
          token = inviteCode();
        tx.create(room, {
          name: name.trim(),
          avatar,
          owner: uid,
          members: [uid],
        });
        tx.create(codes.doc(token), { room: room.id });
        tx.create(secrets.doc(room.id), { code: token });
        return room.id;
      }
      case "join": {
        if (typeof code !== "string" || !/^[A-Z2-9]{12}$/.test(code)) deny();
        const key = await tx.get(codes.doc(code));
        if (!key.exists) deny();
        const room = await tx.get(rooms.doc(key.get("room")));
        if (!room.exists) deny();
        membership(tx, room, uid, "join");
        return room.id;
      }
      case "logout": {
        const list = await tx.get(
          rooms.where("members", "array-contains", uid),
        );
        await leave(tx, list.docs, uid, false);
        return null;
      }
      case "delete":
      case "leave": {
        if (typeof id !== "string" || !/^[a-zA-Z0-9]{20}$/.test(id)) deny();
        const room = await tx.get(rooms.doc(id));
        if (!room.exists) return null;
        if (
          !room.get("members").includes(uid) ||
          (action === "delete" && room.get("owner") !== uid)
        )
          deny();
        await leave(tx, [room], uid, action === "delete");
        return null;
      }
      default:
        deny();
    }
  });
});

// Revocation is atomic. Physical cleanup can safely retry after the parent is gone.
exports.cleanRoom = firestore
  .document("rooms/{room}")
  .onDelete(async (snap) => {
    if (!process.env.FIRESTORE_EMULATOR_HOST) deny();
    for (let attempt = 1; ; attempt++) {
      try {
        await db.recursiveDelete(snap.ref.collection("messages"));
        return;
      } catch (error) {
        if (attempt === 3) throw error;
        await new Promise((resolve) => setTimeout(resolve, attempt * 500));
      }
    }
  });
