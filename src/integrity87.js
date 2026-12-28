// 同一份建置清單給頁面和離線工作程式使用。核對完整內容，不依賴 MIME 或大小。
const Integrity87={
  async matches(res,digest,type){
    if(!res?.ok||!digest||!res.headers.get('content-type')?.includes(type))return false;
    try{
      const bytes=await res.clone().arrayBuffer();
      const sum=await crypto.subtle.digest('SHA-256',bytes);
      return btoa(String.fromCharCode(...new Uint8Array(sum)))===digest;
    }catch(_){return false;}
  },
  pack(res,file){return this.matches(res,HASH87[file],'javascript');}
};
