const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type"
};
Deno.serve(async (req)=>{
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders
    });
  }
  try {
    const body = await req.json();
    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    //const { move_id, fen, multiPv = 3 } = await req.json();
    const move_id = body.move_id || body.record?.id;
    const fen = body.fen || body.record?.fen;
    const multiPv = 3;
    if (!move_id || !fen) {
      throw new Error("move_id and fen are required");
    }
    console.log(`Analyzing position for move_id: ${move_id}, FEN: ${fen}`);
    // Use Lichess cloud evaluation API
    const analysisResult = await analyzeLichessPosition(fen, multiPv);
    if (!analysisResult.success) {
      throw new Error(analysisResult.error || "Failed to analyze position");
    }
    // Store suggested moves in the database
    const suggestions = analysisResult.bestMoves.map((move, index)=>({
        move_id,
        suggestion_from: parseSquare(move.from),
        suggestion_to: parseSquare(move.to),
        confidence: calculateConfidence(move.score, index, analysisResult.bestMoves.length),
        reason: generateReason(move, index)
      }));
    // Insert suggestions using fetch to Supabase REST API
    const insertResponse = await fetch(`${supabaseUrl}/rest/v1/suggested_moves`, {
      method: "POST",
      headers: {
        "apikey": supabaseKey,
        "Authorization": `Bearer ${supabaseKey}`,
        "Content-Type": "application/json",
        "Prefer": "return=representation"
      },
      body: JSON.stringify(suggestions)
    });
    if (!insertResponse.ok) {
      const errorText = await insertResponse.text();
      throw new Error(`Failed to insert suggestions: ${errorText}`);
    }
    const data = await insertResponse.json();
    console.log(`Successfully stored ${suggestions.length} suggestions for move_id: ${move_id}`);
    return new Response(JSON.stringify({
      success: true,
      suggestions: data,
      analysis: {
        fen: analysisResult.fen,
        depth: analysisResult.depth,
        bestMoves: analysisResult.bestMoves
      }
    }), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json"
      },
      status: 200
    });
  } catch (error) {
    console.error("Error in suggest-chess-moves:", error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json"
      },
      status: 400
    });
  }
});
/**
 * Analyze chess position using Lichess Cloud Evaluation API
 * Documentation: https://lichess.org/api#tag/Opening-Explorer/operation/openingExplorerMaster
 */ async function analyzeLichessPosition(fen, multiPv1) {
  try {
    // Lichess Cloud Eval API endpoint
    const apiUrl = `https://lichess.org/api/cloud-eval?fen=${encodeURIComponent(fen)}&multiPv=${multiPv1}`;
    console.log(`Calling Lichess API: ${apiUrl}`);
    const apiResponse = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Accept": "application/json"
      }
    });
    if (!apiResponse.ok) {
      console.warn(`Lichess API returned ${apiResponse.status}. Trying explorer API as fallback...`);
      return await analyzeLichessExplorer(fen);
    }
    const data = await apiResponse.json();
    console.log("Lichess API response:", JSON.stringify(data));
    // Check if we have evaluation data
    if (!data.pvs || data.pvs.length === 0) {
      console.warn("No evaluation data from Lichess cloud eval, trying explorer...");
      return await analyzeLichessExplorer(fen);
    }
    // Parse the PV (principal variation) data
    const bestMoves = data.pvs.map((pv)=>{
      const moveUci = pv.moves.split(' ')[0]; // Get first move in UCI format (e.g., "e2e4")
      return {
        from: moveUci.slice(0, 2),
        to: moveUci.slice(2, 4),
        uci: moveUci,
        score: pv.cp !== undefined ? pv.cp : pv.mate ? pv.mate * 10000 : 0,
        mate: pv.mate || null,
        pv: pv.moves,
        depth: data.depth || 0
      };
    });
    return {
      success: true,
      bestMoves,
      fen,
      depth: data.depth || 0
    };
  } catch (error) {
    console.error("Error calling Lichess API:", error);
    return {
      success: false,
      error: error.message
    };
  }
}
/**
 * Fallback: Use Lichess Explorer API to get popular moves
 * This provides move statistics from master games instead of engine analysis
 */ async function analyzeLichessExplorer(fen) {
  try {
    const apiUrl = `https://explorer.lichess.ovh/masters?fen=${encodeURIComponent(fen)}&topGames=0&recentGames=0`;
    console.log(`Calling Lichess Explorer API: ${apiUrl}`);
    const apiResponse = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Accept": "application/json"
      }
    });
    if (!apiResponse.ok) {
      throw new Error(`Lichess Explorer returned ${apiResponse.status}`);
    }
    const data = await apiResponse.json();
    console.log("Lichess Explorer response:", JSON.stringify(data));
    if (!data.moves || data.moves.length === 0) {
      // Return a default move if nothing found
      return {
        success: true,
        bestMoves: [
          {
            from: "e2",
            to: "e4",
            uci: "e2e4",
            score: 0,
            mate: null,
            pv: "e2e4",
            depth: 0
          }
        ],
        fen,
        depth: 0
      };
    }
    // Convert explorer moves to our format
    // Explorer provides moves with win/draw/loss statistics
    const bestMoves = data.moves.slice(0, 3).map((move)=>{
      const total = move.white + move.draws + move.black;
      const winRate = total > 0 ? move.white / total * 100 : 50;
      return {
        from: move.uci.slice(0, 2),
        to: move.uci.slice(2, 4),
        uci: move.uci,
        score: Math.round((winRate - 50) * 10),
        mate: null,
        pv: move.uci,
        depth: 0,
        games: total,
        winRate: winRate.toFixed(1)
      };
    });
    return {
      success: true,
      bestMoves,
      fen,
      depth: 0
    };
  } catch (error) {
    console.error("Error calling Lichess Explorer API:", error);
    return {
      success: false,
      error: error.message
    };
  }
}
/**
 * Parse chess square notation to coordinates
 * Converts algebraic notation (e.g., "e4") to coordinates
 */ function parseSquare(square) {
  const file = square[0];
  const rank = parseInt(square[1]);
  return {
    file,
    rank,
    x: file.charCodeAt(0) - 'a'.charCodeAt(0),
    y: rank - 1
  };
}
/**
 * Calculate confidence score based on engine evaluation
 */ function calculateConfidence(score, moveRank, totalMoves) {
  // Score is in centipawns (100 centipawns = 1 pawn)
  let baseConfidence = 100;
  // Reduce confidence for lower-ranked moves
  baseConfidence -= moveRank * 15;
  // If there are fewer alternative moves, increase confidence
  if (totalMoves === 1) {
    baseConfidence = 95;
  }
  // Adjust based on how clear the best move is
  // A forced mate gets maximum confidence
  if (Math.abs(score) > 5000) {
    baseConfidence = Math.max(baseConfidence, 90 - moveRank * 10);
  }
  return Math.max(Math.min(baseConfidence, 100), 20);
}
/**
 * Generate human-readable reason for the suggestion
 */ function generateReason(move, rank) {
  const reasons = [];
  if (rank === 0) {
    reasons.push("Best move according to engine analysis");
  } else {
    reasons.push(`Alternative move (option #${rank + 1})`);
  }
  if (move.mate !== null && move.mate !== undefined) {
    const mateIn = Math.abs(move.mate);
    if (move.mate > 0) {
      reasons.push(`Forces checkmate in ${mateIn} move${mateIn > 1 ? 's' : ''}`);
    } else {
      reasons.push(`Only defense against checkmate in ${mateIn} move${mateIn > 1 ? 's' : ''}`);
    }
  } else if (move.score !== undefined) {
    const pawns = (move.score / 100).toFixed(1);
    const absScore = Math.abs(move.score);
    if (absScore > 300) {
      if (move.score > 0) {
        reasons.push(`Winning advantage (+${pawns} pawns)`);
      } else {
        reasons.push(`Significant disadvantage (${pawns} pawns)`);
      }
    } else if (absScore > 100) {
      if (move.score > 0) {
        reasons.push(`Clear advantage (+${pawns} pawns)`);
      } else {
        reasons.push(`Slight disadvantage (${pawns} pawns)`);
      }
    } else if (absScore > 30) {
      if (move.score > 0) {
        reasons.push(`Small advantage (+${pawns} pawns)`);
      } else {
        reasons.push(`Small disadvantage (${pawns} pawns)`);
      }
    } else {
      reasons.push("Balanced position");
    }
  }
  // Add game statistics if available (from explorer API)
  if (move.games && move.winRate) {
    reasons.push(`Played in ${move.games} master games with ${move.winRate}% win rate`);
  }
  return reasons.join(". ");
}
