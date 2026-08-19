const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

function extractImageUrl(payload, articleId) {
  if (payload?.imageUrl) {
    return payload.imageUrl;
  }

  const list = Array.isArray(payload?.aggregateArticleList)
    ? payload.aggregateArticleList
    : [];

  const exact = list.find(
    (item) =>
      String(item?.articleId || '').toUpperCase() ===
      String(articleId || '').toUpperCase()
  );

  if (exact?.imageUrl) {
    return exact.imageUrl;
  }

  return list[0]?.imageUrl || '';
}

app.get('/api/adidas/:articleId', async (req, res) => {
  const articleId = String(req.params.articleId || '').trim().toUpperCase();

  if (!/^[A-Z0-9]{4,20}$/.test(articleId)) {
    return res.status(400).json({
      error: '货号格式不正确，请输入字母数字组合，例如 KK1551'
    });
  }

  const apiUrl = `https://ecp-public.api.adidas.com.cn/o2pcm/v1/pub/platform-products/detail?articleId=${encodeURIComponent(articleId)}`;

  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        accept: 'application/json, text/plain, */*',
        'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
        origin: 'https://www.adidas.com.cn',
        referer: 'https://www.adidas.com.cn/',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36',
        'x-source': 'COM'
      }
    });

    if (!response.ok) {
      return res.status(response.status).json({
        error: `阿迪达斯接口请求失败，状态码 ${response.status}`
      });
    }

    const data = await response.json();
    const priceValue = Number(data?.salePrice);
    const imageUrl = extractImageUrl(data, articleId);

    if (!data?.articleId) {
      return res.status(404).json({
        error: `未查到货号 ${articleId} 对应商品`
      });
    }

    return res.json({
      articleId: String(data.articleId),
      price: Number.isFinite(priceValue) ? priceValue : null,
      imageUrl
    });
  } catch (error) {
    return res.status(500).json({
      error: `查询失败：${error.message}`
    });
  }
});

app.listen(PORT, () => {
  console.log(`adidas price viewer running on http://localhost:${PORT}`);
});