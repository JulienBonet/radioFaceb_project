// client/src/components/LastTracks.tsx
import { Box, Typography } from '@mui/material';
import Divider from '@mui/material/Divider';
import { useEffect, useState, Fragment } from 'react';

interface Track {
  id: number;
  title: string;
  author: string;
  img_medium_url: string;
  ts: number;
}

type Props = {
  compact?: boolean;
};

export default function LastTracks({ compact = false }: Props) {
  const [tracks, setTracks] = useState<Track[]>([]);

  useEffect(() => {
    const fetchTracks = async () => {
      const res = await fetch(
        'https://ecmanager6.pro-fhi.net:1390/api/v2/history/?limit=5&server=1',
      );
      const data = await res.json();
      setTracks(data.results.slice(1));
    };

    fetchTracks();

    const interval = setInterval(fetchTracks, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Box
      sx={{
        border: '1px dashed #444',
        borderRadius: 2,
        p: 2,
        maxWidth: '100%',
        overflow: 'hidden',
        minWidth: 0,
      }}
    >
      <Typography sx={{ color: 'black', mb: 1 }}>Derniers titres</Typography>
      <Divider sx={{ my: 1 }} />

      {tracks.map((t) => (
        <Fragment key={`${t.ts}-${t.title}`}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              mb: compact ? 1 : 2,
              gap: 2,
              minWidth: 0,
            }}
          >
            <Box
              component="img"
              src={t.img_medium_url || '/images/cover_default.jpg'}
              alt={`Pochette de ${t.title} par ${t.author}`}
              sx={{
                width: compact ? 40 : 50,
                height: compact ? 40 : 50,
                borderRadius: 1,
                border: '1px solid rgba(80, 78, 78, 0.27)',
              }}
            />

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                noWrap
                sx={{
                  color: 'black',
                  fontSize: compact ? 12 : 14,
                  whiteSpace: {
                    xs: 'normal',
                    sm: 'nowrap',
                  },
                  overflow: 'hidden',
                  textOverflow: {
                    xs: 'clip',
                    sm: 'ellipsis',
                  },
                }}
              >
                {t.author} — {t.title}
              </Typography>
            </Box>

            <Typography
              sx={{
                color: 'black',
                fontSize: 12,
                flexShrink: 0,
              }}
            >
              {new Date(t.ts).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Typography>
          </Box>

          <Divider sx={{ my: 1 }} />
        </Fragment>
      ))}
    </Box>
  );
}
