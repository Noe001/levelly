import { test, expect } from '@playwright/test';

const TEST_EMAIL = 'testuser2@example.com';
const TEST_PASSWORD = 'password123';

const answers = [
  'これまでに3つの大規模プロジェクトを完了させ、売上を前年比150%に増加させました。AI導入プロジェクトで作業効率30%向上。',
  'タイトな期限のプロジェクトで、チームメンバーが病気で欠勤した際、私が主導して残りのメンバーを再編成し、期限通りに納品しました。',
  'React、TypeScript、Node.jsを専門とし、フルスタック開発が得意です。Pythonでのデータ分析も行えます。',
  '最近はNext.jsとAI APIの統合を学びました。公式ドキュメントと実際のプロジェクトで習得しました。',
  'チームリーダーとして3年の経験があり、メンバーの強みを活かしたタスク分配を心がけています。',
  '積極的な傾聴と、相手の立場に立った説明を心がけています。フィードバックは建設的に受け止めます。',
  'クラウドインフラとAI技術に詳しく、AWSとGCPの資格を保有しています。',
  '技術ブログ、カンファレンス、オンラインコースで常に最新情報を収集しています。',
  'データに基づいた判断と、長期的な視点を大切にしています。チームの合意形成を重視します。',
  '5年以内に技術責任者となり、チームを牽引しながらイノベーションを起こしたいと考えています。'
];

test('Levelly 完全フローテスト', async ({ page }) => {
  // 1. ランディングページ
  await page.goto('http://localhost:3000');
  await expect(page.getByText('あなたの真の価値を数値化')).toBeVisible();
  
  // 2. サインアップ
  await page.getByRole('button', { name: 'アカウントをお持ちでないですか？新規登録' }).click();
  await page.getByPlaceholder('your@email.com').fill(TEST_EMAIL);
  await page.getByPlaceholder('••••••••').fill(TEST_PASSWORD);
  await page.getByRole('button', { name: 'アカウント作成' }).click();
  
  // 3. ダッシュボード
  await expect(page.getByText('こんにちは')).toBeVisible({ timeout: 10000 });
  
  // 4. アセスメント開始
  await page.getByRole('button', { name: 'アセスメント開始' }).click();
  
  // 5. 質問に回答（10問）
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`質問 ${i + 1} / 10`)).toBeVisible();
    await page.getByPlaceholder('ここに回答を入力してください...').fill(answers[i]);
    await page.getByRole('button', { name: i === 9 ? '完了' : '次へ' }).click();
  }
  
  // 6. 結果ページ
  await expect(page.getByText('あなたのレベル評価結果')).toBeVisible({ timeout: 20000 });
  await expect(page.getByText(/Lv\.\d+/)).toBeVisible();
  
  // 7. ダッシュボードへ戻る
  await page.getByRole('button', { name: 'ダッシュボードへ戻る' }).click();
  await expect(page.getByText('アセスメント履歴')).toBeVisible();
});
