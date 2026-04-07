import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { useSnapshot } from 'valtio';

import enhanceContent from '../utils/enhance-content';
import handleContentLinks from '../utils/handle-content-links';
import states, { statusKey } from '../utils/states';

const HTTP_REGEX = /^http/i;

interface PostContentProps {
  post: {
    id: string;
    content: string;
    emojis?: unknown[];
    language?: string;
    mentions?: unknown[];
    url?: string;
  };
  instance?: string;
  previewMode?: boolean;
}

const PostContent =
  /*memo(*/
  ({ post, instance, previewMode }: PostContentProps) => {
    const { content, emojis, language, mentions, url } = post;
    const snapStates = useSnapshot(states);
    const sKey = statusKey(post.id, instance);
    const quotes = snapStates.statusQuotes[sKey];

    const divRef = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
      if (!divRef.current) return;
      const dom = enhanceContent(content, {
        emojis,
        returnDOM: true,
      });
      // Remove target="_blank" from links
      for (const a of dom.querySelectorAll('a.u-url[target="_blank"]')) {
        if (!HTTP_REGEX.test(a.innerText.trim())) {
          a.removeAttribute('target');
        }
      }
      divRef.current.replaceChildren(dom.cloneNode(true));
    }, [content, (emojis as unknown[])?.length]);

    useEffect(() => {
      // Find all links that's in states.statusQuotes and add 'is-quote' class
      if (quotes?.length) {
        for (const a of divRef.current!.querySelectorAll('a')) {
          if (quotes.some((quote: any) => quote?.originalURL === a.href)) {
            a.classList.add('is-quote');
          }
        }
      }
    }, [(quotes as any)?.length]);

    return (
      <div
        ref={divRef}
        lang={language}
        dir="auto"
        class="inner-content"
        onClick={handleContentLinks({
          mentions,
          instance,
          previewMode,
          statusURL: url,
        })}
      />
    );
  }; /*,
  (oldProps, newProps) => {
    const { post: oldPost } = oldProps;
    const { post: newPost } = newProps;
    return oldPost.content === newPost.content;
  },
);*/

export default PostContent;
