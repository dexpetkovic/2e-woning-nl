import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { BLOG_INDEX_PATH } from '@/utils/blogArticles';

const BlogBackLink: React.FC = () => {
  const { t } = useTranslation('common');
  return (
    <Link href={BLOG_INDEX_PATH} className="inline-flex items-center gap-1 text-[15px] text-accent-500 no-underline hover:underline">
      <span aria-hidden="true">‹</span> {t('blog.backToBlog')}
    </Link>
  );
};

export default BlogBackLink;
