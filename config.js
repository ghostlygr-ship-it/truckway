window.CAR=/[?&]car=1/.test(location.search);
// Κοινός server: δημόσια διεύθυνση και δημόσιο κλειδί (όχι μυστικά)
window.TW={url:"https://urmwzbvxnpkhjpuoppnu.supabase.co",key:"sb_publishable_08ukk7jmmJDNV1K2UdLzGg_Q3VkDbPO",roads:"https://urmwzbvxnpkhjpuoppnu.supabase.co/storage/v1/object/public/roads/"};
// Δικά μας αρχεία δρόμων (tools/make_roads.py): TW.roads="https://…/roads/". Όσο λείπει, ρωτάει τους δημόσιους server. Είναι στον δικό μας server, που ο Core.java τον δέχεται ήδη
// TW.flow=true ανάβει τις μετρημένες ταχύτητες, όταν ανέβει το server/flow. Ως τότε δεν ρωτάει τίποτα
// TW.ai=true ανάβει το AI στο «Ρώτα», όταν ανέβει το server/ask. Ως τότε δεν φαίνεται πουθενά η λέξη AI
