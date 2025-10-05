// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.58.0';
import { Chess } from 'https://esm.sh/chess.js@1.4.0';
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};
Deno.serve(async (req)=>{
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: corsHeaders
    });
  }
  console.info('server started');
  try {
    const supabaseClient = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
      global: {
        headers: {
          Authorization: req.headers.get('Authorization')
        }
      }
    });
    // Find the oldest unvalidated move for this game
    const { data: currentMove } = await supabaseClient.from('player_moves').select('*').is('is_valid', null).order('id', 'asc').limit(1).maybeSingle();
    // No unvalidated moves - done!
    if (!currentMove) {
      return new Response(JSON.stringify({
        success: true,
        allValidated: true
      }), {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      });
    }
    const moveId = currentMove.id;
    // Find the most recent VALID move
    const { data: previousMove } = await supabaseClient.from('player_moves').select('*').eq('is_valid', true).lt('id', moveId).order('id', {
      ascending: false
    }).limit(1).maybeSingle();
    // No previous move = starting position (guaranteed valid by client)
    if (!previousMove) {
      await supabaseClient.from('player_moves').update({
        is_valid: true,
      }).eq('id', moveId);
      return new Response(JSON.stringify({
        success: true,
        isLegal: true,
        moveId,
        reason: 'starting_position'
      }), {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      });
    }
    const startingFen = previousMove.fen;
    const targetFen = currentMove.fen;
    // Quick duplicate check
    const startingCore = startingFen.split(' ').slice(0, 4).join(' ');
    const targetCore = targetFen.split(' ').slice(0, 4).join(' ');
    if (startingCore === targetCore) {
      const { error: updateError } = supabaseClient.from('player_moves').update({
        is_valid: false,
      }).eq('id', moveId);
      return new Response(JSON.stringify({
        success: true,
        isLegal: false,
        moveId,
        updateError,
        reason: 'duplicate'
      }), {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      });
    }
    // Validate the move
    const chess = new Chess(startingFen);
    const legalMoves = chess.moves({
      verbose: true
    });
    let isLegal = false;
    let moveDetails = null;
    for (const move of legalMoves){
      const testChess = new Chess(startingFen);
      testChess.move(move.san);
      const testCore = testChess.fen().split(' ').slice(0, 4).join(' ');
      if (testCore === targetCore) {
        isLegal = true;
        moveDetails = {
          from: move.from,
          to: move.to,
          piece: move.piece,
          san: move.san,
          captured: move.captured || null
        };
        break;
      }
    }
    // Update the move
    await supabaseClient.from('player_moves').update({
      is_valid: isLegal,
    }).eq('id', moveId);
    return new Response(JSON.stringify({
      success: true,
      isLegal,
      moveId,
      moveDetails
    }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      },
      status: 200
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      },
      status: 400
    });
  }
});
