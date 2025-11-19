# 微信公众号 Markdown 编辑器

一个专门用于编写、预览并复制微信公众号图文的 Web Markdown 编辑器。

---

## 一、如何启动和使用

### 1. 启动本地开发

1. 安装依赖：

   ```bash
   npm install
   ```

2. 启动开发服务器：

   ```bash
   npm run dev
   ```

3. 浏览器访问终端输出的本地地址（默认类似 `http://localhost:5173`）。

### 2. 基本使用流程

1. 左侧输入 Markdown 文本。
2. 右侧实时预览微信公众号排版效果。
3. 点击工具栏中的复制按钮，将内容复制为公众号可用格式。
4. 直接粘贴到微信公众号后台编辑器即可发布。

> 如不需要 COS 上传图片或登录白名单功能，可暂时忽略下文两个配置文件。

---

## 二、`config_image.json` 配置（COS 图片上传）

如果希望在编辑器中上传图片到腾讯云 COS，需要在项目根目录新建 `config_image.json` 文件。

### 1. 必填字段

- `secretId`：腾讯云 API 密钥 SecretId。
- `secretKey`：腾讯云 API 密钥 SecretKey。
- `bucket`：COS 存储桶名称，例如：`example-1234567890`。
- `region`：COS 地域标识，例如：`ap-guangzhou`。

> 以上四个字段缺一不可，否则会在上传时抛出错误。

### 2. 可选字段

- `protocol`：访问协议，默认 `https`。
  - 示例：`"https"`、`"http"`、`"https://"`、`"http://"` 均可。
- `customDomain`：自定义访问域名（不带路径），如设置则优先使用此域名生成图片 URL。
  - 示例：`"img.example.com"` 或 `"https://static.example.com"`。
- `storagePath`：存储路径模板，用于生成 COS 对象 key。
  - 支持占位符：`"${yyyy}"`、`"${MM}"`、`"${dd}"`、`"${hh}"`、`"${mm}"`、`"${ss}"`、`"${fileName}"`。
  - 若为空或替换后为空，则自动使用时间戳+文件名作为 key。
- `generateMarkdownLink`：是否生成 Markdown 图片语法。默认 `true`。
  - `true`：返回 `![文件名](图片地址)`。
  - `false`：只返回纯图片 URL。

### 3. 示例配置

```json
{
  "secretId": "AKIDxxxxxxxxxxxxxxxxxxxx",
  "secretKey": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "bucket": "your-bucket-1234567890",
  "region": "ap-guangzhou",
  "protocol": "https",
  "customDomain": "img.example.com",
  "storagePath": "wx-md/${yyyy}/${MM}/${dd}/${fileName}",
  "generateMarkdownLink": true
}
```

> 可使用 `scripts/test_cos_config.py` 对 `config_image.json` 进行连通性和配置校验。

---

## 三、`name.txt` 白名单配置（登录校验）

应用启动时会从项目根目录的 `name.txt` 中读取允许访问的姓名列表，用于简单的登录校验。

### 1. 格式要求

- 文件编码：UTF-8。
- 每一行表示一个姓名。
- 行首行尾的空白会被自动去除。
- 为空行会被自动忽略。

### 2. 示例 `name.txt`

```text
张三
李四
王五

Alice
Bob
```

在登录页输入的姓名，必须与 `name.txt` 中某一行完全一致（去除前后空格后），否则会提示无访问权限。

