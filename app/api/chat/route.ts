import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: Request) {
  try {
    // 認証チェック
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: "認証が必要です" },
        { status: 401 }
      );
    }

    const { query, conversationId, userId, files } = await request.json();
    
    // リクエストのuserIdと認証されたユーザーのIDが一致することを確認
    if (userId !== user.id) {
      return NextResponse.json(
        { error: "無効なユーザーIDです" },
        { status: 403 }
      );
    }

    const response = await fetch("https://api.dify.ai/v1/chat-messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.DIFY_API_KEY}`,
      },
      body: JSON.stringify({
        inputs: {},
        query,
        response_mode: "blocking",
        conversation_id: conversationId || "",
        user: userId,
        files: files || [],
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "エラーが起きました。少し時間をおいてお願いします。" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Chat API Error:", error);
    return NextResponse.json(
      { error: "エラーが起きました。少し時間をおいてお願いします。" },
      { status: 500 }
    );
  }
} 