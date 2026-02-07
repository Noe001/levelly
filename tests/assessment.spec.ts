import { test, expect } from '@playwright/test';

test('Levelly アセスメント高速テスト', async ({ page }) => {
  const answers = [
    'これまでに3つの大規模プロジェクトを完了させ、売上を前年比150%に増加させました。AI導入で作業効率30%向上。',
    'タイトな期限のプロジェクトで、チームメンバーが病気で欠勤した際、私が主導して再編成し、期限通りに納品しました。',
    'React、TypeScript、Node.jsを専門とし、フルスタック開発が得意です。Pythonでのデータ分析も行えます。',
    '最近はNext.jsとAI APIの統合を学びました。公式ドキュメントと実際のプロジェクトで習得しました。',
    'チームリーダーとして3年の経験があり、メンバーの強みを活かしたタスク分配を心がけています。',
    '積極的な傾聴と、相手の立場に立った説明を心がけています。フィードバックは建設的に受け止めます。',
    'クラウドインフラとAI技術に詳しく、AWSとGCPの資格を保有しています。',
    '技術ブログ、カンファレンス、オンラインコースで常に最新情報を収集しています。',
    'データに基づいた判断と、長期的な視点を大切にしています。チームの合意形成を重視します。',
    '5年以内に技術責任者となり、チームを牽引しながらイノベーションを起こしたいと考えています。'
  ];

  await page.goto('http://localhost:3000/assessment');
  
  // 10問に回答
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`質問 ${i + 1} / 10`)).toBeVisible({ timeout: 5000 });
    await page.getByPlaceholder('ここに回答を入力してください...').fill(answers[i]);
    
    const btnText = i === 9 ? '完了' : '次へ';
    await page.getByRole('button', { name: btnText }).click();
    
    // 最後の質問の場合は結果ページへ遷移
    if (i === 9) {
      await expect(page.getByText('あなたのレベル評価結果')).toBeVisible({ timeout: 30000 });
    }
  }
});
