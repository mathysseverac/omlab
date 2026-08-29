export async function onRequestPost(context) {
  try {
    const request = context.request;
    const env = context.env; // Cloudflare stocke les clés API ici
    const data = await request.json();
    const { budget, usage } = data;

    const EBAY_APP_ID = env.EBAY_APP_ID;
    const EBAY_CERT_ID = env.EBAY_CERT_ID;

    const getEbayToken = async () => {
      if (!EBAY_APP_ID || !EBAY_CERT_ID) return null;
      // btoa remplace Buffer.from pour encoder en base64 sur Cloudflare
      const authHeader = btoa(`${EBAY_APP_ID}:${EBAY_CERT_ID}`); 
      try {
        const response = await fetch('https://api.ebay.com/identity/v1/oauth2/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': `Basic ${authHeader}`
          },
          body: 'grant_type=client_credentials&scope=https://api.ebay.com/oauth/api_scope'
        });
        const json = await response.json();
        return json.access_token;
      } catch (e) {
        console.error("Erreur Token eBay:", e);
        return null;
      }
    };

    const searchEbayPart = async (token, keyword, categoryId, fallbackPrice, fallbackName) => {
      const fallbackLink = `https://www.ebay.fr/sch/i.html?_nkw=${encodeURIComponent(keyword)}&LH_ItemCondition=3000`;
      
      if (!token) return { name: fallbackName, price: fallbackPrice, link: fallbackLink, state: 'Occasion', source: 'eBay' };

      try {
        const url = `https://api.ebay.com/buy/browse/v1/item_summary/search?q=${encodeURIComponent(keyword)}&category_ids=${categoryId}&filter=conditionIds:{3000}&limit=3`;
        const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
        const json = await res.json();

        if (json.itemSummaries && json.itemSummaries.length > 0) {
          const item = json.itemSummaries[0];
          const itemPrice = parseFloat(item.price.value);
          const shippingPrice = item.deliveryOptions && item.deliveryOptions[0].shippingCost ? parseFloat(item.deliveryOptions[0].shippingCost.value) : 0;
          const totalEbayPrice = Math.round(itemPrice + shippingPrice);

          return {
            name: item.title.slice(0, 55) + '...',
            price: totalEbayPrice,
            link: item.itemWebUrl,
            state: 'Occasion (Livraison incluse)',
            source: 'eBay'
          };
        }
      } catch (e) {
        console.error(`Erreur recherche eBay pour ${keyword}:`, e);
      }
      return { name: fallbackName, price: fallbackPrice, link: fallbackLink, state: 'Occasion', source: 'eBay' };
    };

    let architecture = {};
    if (budget < 500) {
      architecture = {
        cpu: { query: 'Ryzen 5 3600 processeur', cat: '164', fallbackPrice: 60, name: 'AMD Ryzen 5 3600' },
        mobo: { query: 'carte mere b450m am4', cat: '1244', fallbackPrice: 50, name: 'Carte Mère B450M' },
        ram: { query: '16Go DDR4 3200', cat: '170083', fallbackPrice: 30, name: '16Go DDR4 3200MHz' },
        ssd: { query: 'SSD 500Go', cat: '175669', fallbackPrice: 30, name: 'SSD 500Go' },
        psu: { query: 'Alimentation pc 500W', cat: '42017', fallbackPrice: 35, name: 'Alim 500W' },
        case: { query: 'Boitier PC ATX', cat: '42014', fallbackPrice: 35, name: 'Boîtier PC' },
        gpu: usage === 'work' ? null : { query: 'GTX 1660 Super', cat: '27386', fallbackPrice: 120, name: 'NVIDIA GTX 1660 Super' }
      };
    } else if (budget >= 500 && budget < 800) {
      architecture = {
        cpu: { query: 'Ryzen 5 5600 processeur', cat: '164', fallbackPrice: 90, name: 'AMD Ryzen 5 5600' },
        mobo: { query: 'carte mere b550m am4', cat: '1244', fallbackPrice: 70, name: 'Carte Mère B550M' },
        ram: { query: '16Go DDR4 3600', cat: '170083', fallbackPrice: 35, name: '16Go DDR4 3600MHz' },
        ssd: { query: 'SSD NVMe 1To', cat: '175669', fallbackPrice: 45, name: 'SSD NVMe 1To' },
        psu: { query: 'Alimentation 650W', cat: '42017', fallbackPrice: 45, name: 'Alim 650W' },
        case: { query: 'Boitier PC ATX', cat: '42014', fallbackPrice: 40, name: 'Boîtier PC Gamer' },
        gpu: usage === 'work' ? null : { query: 'RTX 3060', cat: '27386', fallbackPrice: 200, name: 'NVIDIA RTX 3060' }
      };
    } else {
      architecture = {
        cpu: { query: 'Ryzen 5 7600 processeur', cat: '164', fallbackPrice: 150, name: 'AMD Ryzen 5 7600' },
        mobo: { query: 'carte mere b650 am5', cat: '1244', fallbackPrice: 100, name: 'Carte Mère B650' },
        ram: { query: '32Go DDR5 6000', cat: '170083', fallbackPrice: 80, name: '32Go DDR5' },
        ssd: { query: 'SSD NVMe 1To', cat: '175669', fallbackPrice: 45, name: 'SSD NVMe 1To' },
        psu: { query: 'Alimentation 750W', cat: '42017', fallbackPrice: 55, name: 'Alim 750W' },
        case: { query: 'Boitier PC ATX', cat: '42014', fallbackPrice: 50, name: 'Boîtier PC Airflow' },
        gpu: usage === 'work' ? null : { query: 'RX 6700 XT', cat: '27386', fallbackPrice: 260, name: 'AMD RX 6700 XT' }
      };
    }

    const token = await getEbayToken();

    const [cpuData, moboData, ramData, ssdData, psuData, caseData, gpuData] = await Promise.all([
      searchEbayPart(token, architecture.cpu.query, architecture.cpu.cat, architecture.cpu.fallbackPrice, architecture.cpu.name),
      searchEbayPart(token, architecture.mobo.query, architecture.mobo.cat, architecture.mobo.fallbackPrice, architecture.mobo.name),
      searchEbayPart(token, architecture.ram.query, architecture.ram.cat, architecture.ram.fallbackPrice, architecture.ram.name),
      searchEbayPart(token, architecture.ssd.query, architecture.ssd.cat, architecture.ssd.fallbackPrice, architecture.ssd.name),
      searchEbayPart(token, architecture.psu.query, architecture.psu.cat, architecture.psu.fallbackPrice, architecture.psu.name),
      searchEbayPart(token, architecture.case.query, architecture.case.cat, architecture.case.fallbackPrice, architecture.case.name),
      architecture.gpu ? searchEbayPart(token, architecture.gpu.query, architecture.gpu.cat, architecture.gpu.fallbackPrice, architecture.gpu.name) : Promise.resolve(null)
    ]);

    let elements = [
      { type: 'Cerveau (Processeur)', ...cpuData },
      { type: 'Carte Mère', ...moboData },
      { type: 'Mémoire (RAM)', ...ramData },
      { type: 'Stockage', ...ssdData },
      { type: 'Alimentation', ...psuData },
      { type: 'Boîtier', ...caseData }
    ];

    if (gpuData) {
      elements.push({ type: 'Carte Graphique', ...gpuData });
    }

    const totalCalculated = elements.reduce((acc, part) => acc + part.price, 0);

    const generatedConfig = {
      totalCost: totalCalculated,
      economy: Math.round(budget * 0.45), 
      parts: elements
    };

    return new Response(JSON.stringify(generatedConfig), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error("Crash Backend Cloudflare:", error);
    return new Response(JSON.stringify({ error: 'Erreur serveur backend eBay.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}