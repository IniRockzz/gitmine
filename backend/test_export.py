import httpx
import asyncio

async def test():
    try:
        async with httpx.AsyncClient() as client:
            print("Requesting Excel Export...")
            resp = await client.post("http://localhost:8000/export/excel", timeout=60.0)
            print(f"Status: {resp.status_code}")
            if resp.status_code == 200:
                with open("gitmine_intelligence.xlsx", "wb") as f:
                    f.write(resp.content)
                print("Saved gitmine_intelligence.xlsx")
            else:
                print(f"Error: {resp.text}")
    except Exception as e:
        print(f"Failed: {e}")

if __name__ == "__main__":
    asyncio.run(test())
