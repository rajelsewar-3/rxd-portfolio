// Run with node seo.test.cjs to check static pages, or pass the deployed URL.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const domain='https://r-xtreme-digital.com/'
const root=process.argv[2] || pathToFileURL('docs/index.html').href
const urls=[...fs.readFileSync('docs/sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
assert.equal(new Set(urls).size,5)

async function test(channel){
  const browser=await chromium.launch({channel})
  try{
    const page=await browser.newPage({reducedMotion:'reduce'})
    page.setDefaultTimeout(8000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400 && r.url().startsWith(domain))errors.push(r.url())})
    await page.route('https://github-contributions-api.jogruber.de/**',r=>r.abort())
    await page.goto(root)
    const series=await page.locator('.series').evaluateAll(cards=>cards.map(c=>({
      link:c.querySelector('.series-link').href,playlist:c.querySelector('.card').href
    })))
    assert.equal(series.length,4)
    const seen={title:new Set(),description:new Set(),heading:new Set(),image:new Set()}
    for(const [i,url] of urls.entries()){
      if(i) await page.goto(series[i-1].link)
      const expectedPath=new URL(url).pathname
      assert(new URL(page.url()).pathname.replace(/index.html$/,'').endsWith(expectedPath))
      const data=await page.evaluate(async()=>{
        const meta=k=>document.querySelector('meta[name="'+k+'"],meta[property="'+k+'"]')?.content
        const preview=new Image()
        const image=meta('og:image')
        preview.src=location.protocol==='file:' ? image.split('/').slice(location.pathname.endsWith('/docs/index.html')?-2:-1).join('/') : image
        await preview.decode()
        await document.fonts.ready
        return {
          title:document.title,description:meta('description'),image,
          heading:[...document.querySelectorAll('h1')].map(h=>h.getAttribute('aria-label') || h.textContent.trim()),
          canonical:document.querySelector('link[rel=canonical]').href,
          dimensions:[preview.naturalWidth,preview.naturalHeight],
          schema:JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent),
          social:['og','twitter'].map(p=>[meta(p+':title'),meta(p+':description'),meta(p+':image')]),
          ogURL:meta('og:url'),robots:meta('robots')
        }
      })
      assert.equal(data.heading.length,1)
      assert.equal(data.canonical,url)
      assert.equal(data.ogURL,url)
      assert.equal(data.schema.url,url)
      assert.equal(data.schema.name,data.title)
      assert.equal(data.schema.description,data.description)
      assert(data.robots.startsWith('index,follow'))
      assert.deepEqual(data.dimensions,[1200,630])
      for(const tags of data.social)assert.deepEqual(tags,[data.title,data.description,data.image])
      for(const key in seen){
        const value=key==='heading'?data.heading[0]:data[key]
        assert(value && !seen[key].has(value),key+' missing or duplicate')
        seen[key].add(value)
      }
      if(i){
        assert.equal(data.schema.breadcrumb.itemListElement.at(-1).item,url)
        assert.equal(data.schema.mainEntity.url,series[i-1].playlist)
        assert.equal(await page.locator('.feature .pill').getAttribute('href'),series[i-1].playlist)
        assert.deepEqual(await page.locator('.more-series a').evaluateAll(links=>links.map(a=>a.href)),
          [series[(i+2)%4].link,series[i%4].link])
        assert(await page.locator('.feature img').evaluate(img=>img.naturalWidth>0))
      }else{
        assert.equal(data.schema.video['@type'],'VideoObject')
        assert.equal(data.schema.mainEntity['@type'],'Person')
        assert.equal(await page.getByRole('heading',{level:1,name:'R xtreme Digital'}).count(),1)
        assert.equal((await page.locator('.intro-scene').innerText()).trim(),'')
      }
      for(const [width,height] of [[320,568],[390,844],[768,1024],[812,375],[1440,900]]){
        await page.setViewportSize({width,height})
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
        if(!i){
          assert(await page.evaluate(()=>{
            const logo=document.querySelector('.still').getBoundingClientRect()
            return logo.width>0 && Math.abs(logo.left+logo.width/2-innerWidth/2)<1 &&
              Math.abs(logo.top+logo.height/2-innerHeight/2)<innerHeight*.01 &&
              logo.bottom<=document.querySelector('.controls').getBoundingClientRect().top
          }),'intro logo layout at '+width)
        }else{
          const icon=await page.locator('footer #youtube').boundingBox()
          assert(Math.abs(icon.x+icon.width/2-width/2)<1)
          if(width===390){
            await page.click('#menu')
            assert(await page.locator('nav').isVisible())
            await page.keyboard.press('Escape')
            assert(!await page.locator('nav').isVisible())
          }
          if(process.env.SEO_PREVIEWS && [390,1440].includes(width)){
            await page.screenshot({path:'preview-niche-'+i+'-'+width+'.jpg'})
          }
        }
      }
      if(i){
        await page.click('.trail a[href$="#niches"]')
        await page.waitForURL('**#niches')
        await page.waitForSelector('footer:visible')
        assert(await page.locator('#niches').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<2))
      }
      console.log(channel,expectedPath,'OK')
    }
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
test('chrome').then(()=>test('msedge'))
