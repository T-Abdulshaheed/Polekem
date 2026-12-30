export const firebaseConfig = {
  apiKey: "AIzaSyARX-VBOow64TBmcPwZoy48_UzAYtdp9Yc",
  authDomain: "pol-site.firebaseapp.com",
  projectId: "pol-site",
  storageBucket: "pol-site.firebasestorage.app",
  messagingSenderId: "485853055416",
  appId: "1:485853055416:web:02da55457aa9dea285274d",
  measurementId: "G-HWEW46MJMK"
};
export async function adminAccess(user,db,doc,getDocFromServer) {
  if (!user) return false;
  const token=await user.getIdTokenResult();
  if (token.claims.admin===true) return true;
  try {return (await getDocFromServer(doc(db,"admins",user.uid))).data()?.enabled===true;}
  catch {return false;}
}
