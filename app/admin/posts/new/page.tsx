import { PostForm } from '../PostForm';

export default function NewPostPage() {
  return (
    <PostForm
      initial={{
        title: '',
        excerpt: '',
        contentHtml: '',
        tags: [],
        published: false,
        mcqs: [],
      }}
    />
  );
}
